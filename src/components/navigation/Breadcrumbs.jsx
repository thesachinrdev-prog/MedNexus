import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Standardized workspace + module breadcrumb trail used across all four MedNexus portals.
 * Gracefully collapses parent hierarchy on narrow screens while preserving current module clarity.
 */
export default function Breadcrumbs({ breadcrumbs = [] }) {
  if (!breadcrumbs.length) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden md:flex items-center text-[13px] text-[#64748B] min-w-0 max-w-full"
    >
      {breadcrumbs.map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        const collapseGroup = !isLast && breadcrumbs.length > 2 && crumb.isGroup;
        const collapseParent = !isLast && crumb.isParentRoute;
        const collapseRoot = crumb.isRoot;

        const visibilityClass = collapseGroup
          ? 'hidden 2xl:inline-block'
          : collapseParent
          ? 'hidden xl:inline-block'
          : collapseRoot
          ? breadcrumbs.length > 2
            ? 'hidden 2xl:inline-block'
            : 'hidden xl:inline-block'
          : '';

        return (
          <React.Fragment key={`${crumb.path}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className={`w-3.5 h-3.5 mx-1.5 text-[#CBD5E1] shrink-0 ${visibilityClass}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
            )}

            {isLast ? (
              <span className="inline-flex items-center gap-2 font-semibold text-[#172B3A] text-[13.5px] lg:text-[14px] tracking-[-0.015em] min-w-0">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[#147F80] shrink-0"
                />
                <span className="truncate max-w-[150px] lg:max-w-[200px] xl:max-w-[240px] 2xl:max-w-[300px]">
                  {crumb.label}
                </span>
              </span>
            ) : (
              <Link
                to={crumb.path}
                className={`font-medium text-[#64748B] hover:text-[#147F80] transition-colors duration-150 truncate max-w-[130px] shrink-0 ${visibilityClass}`}
              >
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
