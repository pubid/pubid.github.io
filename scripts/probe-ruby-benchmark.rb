#!/usr/bin/env ruby
# frozen_string_literal: true

# The ruby reference probe: run the pubid (ruby) engine over the
# benchmark dataset and emit its predictions as a submission file
# (issue pubid/pubid.github.io#47, umbrella pubid#809).
#
#   ruby scripts/probe-ruby-benchmark.rb \
#     --dataset public/benchmark/dataset/<file>.jsonl \
#     --predictions /tmp/predictions-ruby.jsonl
#
# Every dataset row is attempted: a parse-row prediction carries the
# engine's canonical render, its typed components (the reference
# to_hash, string-keyed) and its URN (when the engine emits one); a
# rejected parse or a correctly-rejected negative predicts kind:reject.
# The probe is honest: whatever the engine does, win or lose, is what
# the evaluator scores.

require 'json'
require 'optparse'

options = { dataset: nil, predictions: nil }
OptionParser.new do |opts|
  opts.banner = 'Usage: ruby scripts/probe-ruby-benchmark.rb [options]'
  opts.on('--dataset PATH') { |v| options[:dataset] = v }
  opts.on('--predictions PATH') { |v| options[:predictions] = v }
end.parse!
abort('--dataset and --predictions are required') unless options[:dataset] && options[:predictions]

# The engine under test: the sibling pubid checkout first (matching the
# testsuite tooling's resolution), else whatever `gem "pubid"` provides.
root = File.expand_path('..', __dir__)
LIB_CANDIDATES = [
  ENV['PUBID_LIB'],
  File.expand_path('../pubid/lib', root),
].compact.freeze
lib = LIB_CANDIDATES.find { |d| Dir.exist?(File.join(d, 'pubid')) }
$LOAD_PATH.unshift(lib) if lib && !$LOAD_PATH.include?(lib)
require 'pubid'

version = begin
  Gem.loaded_specs.fetch('pubid').version.to_s
rescue KeyError
  defined?(Pubid::VERSION) ? Pubid::VERSION.to_s : 'unknown'
end
warn "engine pubid (ruby) #{version} from #{lib || 'bundler'}"

# The testsuite's flavor-directory -> registry key mapping (tools/export.rb).
REGISTRY_KEYS = { 'tgpp' => '3gpp' }.freeze
modules = {}

def plainify(value)
  case value
  when Hash then value.to_h { |k, v| [k.to_s, plainify(v)] }
  when Array then value.map { |v| plainify(v) }
  when String, Integer, Float, TrueClass, FalseClass, NilClass then value
  else value.to_s
  end
end

out = File.open(options[:predictions], 'w')
attempted = { parse: 0, reject: 0 }

# The probe attempts a parse on EVERY row (parse rows and negatives
# alike); the engine's outcome is the prediction, whatever it is.
#
# The predicted canonical/URN/components are those of the RESOLVED
# identity: the raw parse renders, and the components/URN come from the
# re-parse of that render when it succeeds (the corpus's own
# canonicalization rule — the expectation is the identity's typed
# components, not the raw input's parse facets). When the render does
# not re-parse, the direct parse's values are reported as-is. A render
# equal to the input would re-run the same parse on the same string, so
# the direct parse is already the resolved identity.
def prediction_for(row, mod)
  id = mod.parse(row['input'])
  canonical = id.to_s
  source = if canonical == row['input']
             id
           else
             begin
               mod.parse(canonical)
             rescue StandardError
               id
             end
           end
  hash = plainify(source.to_hash)
  { 'id' => row['id'], 'kind' => 'parse',
    'canonical' => canonical,
    'components' => hash,
    'urn' => begin
      u = source.to_urn
      u.is_a?(String) ? u : nil
    rescue StandardError
      nil
    end }
rescue StandardError
  { 'id' => row['id'], 'kind' => 'reject' }
end

File.open(options[:dataset]).each_line do |line|
  row = JSON.parse(line)
  flavor = row['flavor']
  mod = (modules[flavor] ||= begin
    Pubid.eager_load_flavors!
    Pubid::Registry.get(REGISTRY_KEYS.fetch(flavor, flavor))
  rescue StandardError
    nil
  end)

  # Flavor the engine does not carry: emit nothing — the row stays
  # unattempted and the evaluator scores it as a miss.
  next if mod.nil?

  out.write(JSON.generate(prediction_for(row, mod)) + "\n")
  attempted[row['kind'].to_sym] += 1
end
out.close
warn "attempted #{attempted[:parse]} parse + #{attempted[:reject]} reject rows"
