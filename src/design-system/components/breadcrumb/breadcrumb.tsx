import type { BreadcrumbProps } from './types';

export const Breadcrumb = ({ items }: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex items-center gap-1.5 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={item.label} className="flex items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            )}
            {isLast ? (
              <span className="font-medium text-heading" aria-current="page">
                {item.label}
              </span>
            ) : (
              <span className="text-muted">{item.label}</span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
