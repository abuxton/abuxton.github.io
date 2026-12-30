# frozen_string_literal: true

# Opens every link that leaves the blog in a new tab (issue #174).
#
# After each HTML page or post is rendered, every <a href> is checked. A link
# is external when it points at another host, or at one of the sibling sites
# served under this blog's domain from other repositories (listed in
# _config.yml as `external_paths`, for example /dojo/). External links get
# target="_blank", rel="noopener noreferrer", and a visually hidden
# "(opens in new tab)" for screen readers.
#
# A link that already sets a target is left alone, so a post can opt out with
# {:target="_self"}. Chirpy's image lightbox links (class "popup") are left
# alone too, so images still open in the lightbox. HTML comments and content
# inside <pre> (so every code block), <script>, <style> and <textarea> are
# never touched.
#
# This runs because the site is built by GitHub Actions; GitHub's safe-listed
# Pages builder would ignore _plugins/.

require "uri"

module ExternalLinks
  SKIP_BLOCKS = %r{<!--.*?-->|<(pre|script|style|textarea)\b.*?</\1>}mi.freeze
  ANCHOR = %r{<a\b([^>]*)>(.*?)</a>}mi.freeze
  HREF = /\bhref\s*=\s*(["'])(.*?)\1/i.freeze
  REL = /\brel\s*=\s*(["'])(.*?)\1/i.freeze
  TARGET = /\btarget\s*=/i.freeze
  POPUP = /\bclass\s*=\s*(["'])[^"']*\bpopup\b/i.freeze
  NOTE = '<span class="visually-hidden"> (opens in new tab)</span>'

  module_function

  def external?(href, host, paths)
    return false if href.nil? || href.empty?

    if href.start_with?("//") || href =~ %r{\Ahttps?://}i
      uri = URI.parse(href.start_with?("//") ? "https:#{href}" : href)
      return true unless uri.host&.casecmp?(host)

      sibling?(uri.path, paths)
    elsif href.start_with?("/")
      sibling?(href, paths)
    else
      false
    end
  rescue URI::InvalidURIError
    false
  end

  def sibling?(path, paths)
    path = "/" if path.nil? || path.empty?
    paths.any? { |prefix| path == prefix.chomp("/") || path.start_with?(prefix) }
  end

  def rewrite_anchor(attrs, inner)
    rels = %w(noopener noreferrer)
    if (m = attrs.match(REL))
      merged = (m[2].split + rels).uniq.join(" ")
      attrs = attrs.sub(REL, %(rel="#{merged}"))
    else
      attrs = %(#{attrs} rel="noopener noreferrer")
    end
    inner = "#{inner}#{NOTE}" unless inner.include?("(opens in new tab)")
    %(<a#{attrs} target="_blank">#{inner}</a>)
  end

  def process(html, host, paths)
    saved = []
    html = html.gsub(SKIP_BLOCKS) do
      saved << Regexp.last_match(0)
      "\u0000EXTLINK#{saved.length - 1}\u0000"
    end
    html = html.gsub(ANCHOR) do
      whole = Regexp.last_match(0)
      attrs = Regexp.last_match(1)
      inner = Regexp.last_match(2)
      href = attrs[HREF, 2]
      if attrs =~ TARGET || attrs =~ POPUP || !external?(href, host, paths)
        whole
      else
        rewrite_anchor(attrs, inner)
      end
    end
    html.gsub(/\u0000EXTLINK(\d+)\u0000/) { saved[Regexp.last_match(1).to_i] }
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |item|
  next unless item.output_ext == ".html" && item.output

  config = item.site.config
  host = URI.parse(config["url"].to_s).host.to_s
  paths = Array(config["external_paths"]).map { |p| p.end_with?("/") ? p : "#{p}/" }
  item.output = ExternalLinks.process(item.output, host, paths)
end
