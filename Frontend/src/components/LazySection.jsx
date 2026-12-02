import React, {
  useEffect,
  useRef,
  useState,
} from "react";

const LazySection = ({
  children,
  minHeight = "100svh",
  rootMargin = "900px 0px",
  className = "",
}) => {
  const ref = useRef(null);

  const [shouldRender, setShouldRender] =
    useState(false);

  useEffect(() => {
    if (shouldRender) {
      return;
    }

    const element = ref.current;

    if (!element) {
      return;
    }

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      setShouldRender(true);
      return;
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (
            entry.isIntersecting
          ) {
            setShouldRender(true);
            observer.disconnect();
          }
        },
        {
          root: null,
          rootMargin,
          threshold: 0.01,
        }
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    rootMargin,
    shouldRender,
  ]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        minHeight,
      }}
    >
      {shouldRender
        ? children
        : null}
    </div>
  );
};

export default LazySection;