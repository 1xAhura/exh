/**
 * Page header with breadcrumb trail (driven by route `handle.crumb` values),
 * an optional description and an action slot. Also sets the document title.
 */

import * as React from "react";
import { useMatches } from "react-router-dom";
import { Breadcrumbs } from "@/components/common/breadcrumbs";

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  documentTitle?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  documentTitle,
}: PageHeaderProps) {
  const matches = useMatches();
  const crumbs = matches
    .map((match) => {
      const handle = match.handle as { crumb?: string } | undefined;
      return handle?.crumb;
    })
    .filter((crumb): crumb is string => typeof crumb === "string");

  React.useEffect(() => {
    document.title = documentTitle ?? `${title} | سامانه مدیریت معاملات خودرو`;
  }, [title, documentTitle]);

  return (
    <header className="flex flex-col gap-2">
      {crumbs.length > 0 ? <Breadcrumbs items={crumbs} /> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="text-xl font-bold leading-tight">{title}</h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
