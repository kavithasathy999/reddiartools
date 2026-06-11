import { useEffect } from "react";

const SITE_NAME = import.meta.env.VITE_SITE_NAME || "Reddiar Tools";

function defaultOgImage() {
  return `${window.location.origin}/Reddiar%20Tools%20-%20LOGO.jpeg`;
}

function setMeta(selector, attr, value) {
  const cleanValue = value || "";
  let tag = document.head.querySelector(selector);
  if (!tag) {
    if (!cleanValue) return;
    tag = document.createElement("meta");
    const match = selector.match(/\[(name|property)="([^"]+)"\]/);
    if (match) tag.setAttribute(match[1], match[2]);
    document.head.appendChild(tag);
  }
  if (cleanValue) {
    tag.setAttribute(attr, cleanValue);
  } else {
    tag.remove();
  }
}

function setCanonical(value) {
  if (!value) return;
  let tag = document.head.querySelector('link[rel="canonical"]');
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", "canonical");
    document.head.appendChild(tag);
  }
  tag.setAttribute("href", value);
}

function applySeo(seo) {
  const title = seo.meta_title || seo.title || SITE_NAME;
  const description = seo.meta_description || seo.description || "";
  const ogImage = seo.og_image || defaultOgImage();
  document.title = title;
  setMeta('meta[name="description"]', "content", description);
  setMeta('meta[name="keywords"]', "content", seo.meta_keywords || "");
  setMeta('meta[name="robots"]', "content", seo.robots || "index,follow");
  setMeta('meta[property="og:title"]', "content", title);
  setMeta('meta[property="og:description"]', "content", description);
  setMeta('meta[property="og:type"]', "content", seo.og_type || "website");
  setMeta('meta[property="og:site_name"]', "content", SITE_NAME);
  setMeta('meta[property="og:url"]', "content", window.location.href);
  setMeta('meta[property="og:image"]', "content", ogImage);
  setCanonical(window.location.href);
}

export default function SEO({ pageKey, fallback = {}, data }) {
  const fallbackTitle = fallback.meta_title;
  const fallbackDesc = fallback.meta_description;
  const fallbackImage = fallback.og_image;
  const fallbackType = fallback.og_type;

  useEffect(() => {
    let cancelled = false;
    const fallbackObj = {
      meta_title: fallbackTitle,
      meta_description: fallbackDesc,
      og_image: fallbackImage,
      og_type: fallbackType
    };

    if (data) {
      const merged = { ...fallbackObj };
      Object.entries(data).forEach(([key, value]) => {
        if (key.startsWith("og_") || key === "canonical_url") return;
        if (value !== null && value !== undefined && value !== "") merged[key] = value;
      });
      applySeo(merged);
      return undefined;
    }

    async function loadSeo() {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(pageKey)}`);
        const seo = await res.json();
        const merged = { ...fallbackObj };
        Object.entries(seo || {}).forEach(([key, value]) => {
          if (key.startsWith("og_") || key === "canonical_url") return;
          if (value !== null && value !== undefined && value !== "") merged[key] = value;
        });
        if (!cancelled) applySeo(merged);
      } catch {
        if (!cancelled) applySeo(fallbackObj);
      }
    }
    loadSeo();
    return () => {
      cancelled = true;
    };
  }, [pageKey, data, fallbackTitle, fallbackDesc, fallbackImage, fallbackType]);
  return null;
}
