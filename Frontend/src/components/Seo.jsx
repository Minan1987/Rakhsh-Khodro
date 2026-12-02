import { useEffect } from "react";

const SITE_URL = "https://rakhshkhodropars.com";
const DEFAULT_IMAGE = `${SITE_URL}/logotow.png`;

const getAbsoluteUrl = (value) => {
  if (!value) {
    return DEFAULT_IMAGE;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  return `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
};

const setMetaByName = (name, content) => {
  let element = document.head.querySelector(`meta[name="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
};

const setMetaByProperty = (property, content) => {
  let element = document.head.querySelector(`meta[property="${property}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
};

const setCanonical = (url) => {
  let element = document.head.querySelector('link[rel="canonical"]');

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
};

const Seo = ({
  title,
  description,
  canonicalPath = "/",
  image = DEFAULT_IMAGE,
  robots = "index, follow",
  type = "website",
  structuredData = null,
  structuredDataId = "page-structured-data",
}) => {
  useEffect(() => {
    const canonical =
      canonicalPath === "/"
        ? `${SITE_URL}/`
        : canonicalPath.startsWith("http://") ||
            canonicalPath.startsWith("https://")
          ? canonicalPath
          : `${SITE_URL}${canonicalPath.startsWith("/") ? "" : "/"}${canonicalPath}`;

    const absoluteImage = getAbsoluteUrl(image);

    document.title = title;

    setMetaByName("description", description);
    setMetaByName("robots", robots);
    setCanonical(canonical);

    setMetaByProperty("og:title", title);
    setMetaByProperty("og:description", description);
    setMetaByProperty("og:url", canonical);
    setMetaByProperty("og:image", absoluteImage);
    setMetaByProperty("og:type", type);
    setMetaByProperty("og:locale", "fa_IR");
    setMetaByProperty("og:site_name", "رخش خودرو پارس");

    setMetaByName("twitter:card", "summary_large_image");
    setMetaByName("twitter:title", title);
    setMetaByName("twitter:description", description);
    setMetaByName("twitter:image", absoluteImage);

    let jsonLdElement = null;

    if (structuredData) {
      jsonLdElement = document.head.querySelector(
        `script[data-seo-jsonld="${structuredDataId}"]`
      );

      if (!jsonLdElement) {
        jsonLdElement = document.createElement("script");
        jsonLdElement.type = "application/ld+json";
        jsonLdElement.setAttribute("data-seo-jsonld", structuredDataId);
        document.head.appendChild(jsonLdElement);
      }

      jsonLdElement.textContent = JSON.stringify(structuredData);
    }

    return () => {
      if (jsonLdElement) {
        jsonLdElement.remove();
      }
    };
  }, [
    title,
    description,
    canonicalPath,
    image,
    robots,
    type,
    structuredData,
    structuredDataId,
  ]);

  return null;
};

export default Seo;
