"use client";

import { useEffect } from "react";

export default function SiteMotion() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );
    const observeNewSections = () => {
      document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((element) => {
        observer.observe(element);
      });
    };
    document.documentElement.classList.add("motion-ready");
    observeNewSections();
    const mutations = new MutationObserver(observeNewSections);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  return null;
}
