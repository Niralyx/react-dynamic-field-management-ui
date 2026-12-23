interface RouteMeta {
  breadcrumbs: string[];
  searchPlaceholder: string;
}

export function getRouteMeta(pathname: string): RouteMeta {
  if (pathname.startsWith("/fields/create")) {
    return {
      breadcrumbs: ["Custom Fields", "All Fields", "Create Field"],
      searchPlaceholder: "Search field types...",
    };
  }
  if (pathname.startsWith("/fields/") && pathname.endsWith("/edit")) {
    return {
      breadcrumbs: ["Custom Fields", "All Fields", "Edit Field"],
      searchPlaceholder: "Search fields...",
    };
  }
  if (pathname.startsWith("/fields/")) {
    return {
      breadcrumbs: ["Custom Fields", "All Fields", "Field Details"],
      searchPlaceholder: "Search fields...",
    };
  }
  if (pathname.startsWith("/fields")) {
    return {
      breadcrumbs: ["Custom Fields", "All Fields"],
      searchPlaceholder: "Search field name, key, type...",
    };
  }
  if (pathname.startsWith("/groups")) {
    return {
      breadcrumbs: ["Custom Fields", "Field Groups"],
      searchPlaceholder: "Search field groups...",
    };
  }
  if (pathname.startsWith("/form-builder")) {
    return {
      breadcrumbs: ["Custom Fields", "Form Builder"],
      searchPlaceholder: "Search field library...",
    };
  }
  if (pathname.startsWith("/forms")) {
    return {
      breadcrumbs: ["Custom Fields", "Forms & Assignments"],
      searchPlaceholder: "Search forms or modules...",
    };
  }
  if (pathname.startsWith("/rules")) {
    return {
      breadcrumbs: ["Custom Fields", "Conditional Rules"],
      searchPlaceholder: "Search conditional rules...",
    };
  }
  if (pathname.startsWith("/permissions")) {
    return {
      breadcrumbs: ["Custom Fields", "Field Permissions"],
      searchPlaceholder: "Search fields...",
    };
  }
  if (pathname.startsWith("/values")) {
    return {
      breadcrumbs: ["Custom Fields", "Field Values"],
      searchPlaceholder: "Search records or values...",
    };
  }
  if (pathname.startsWith("/audit")) {
    return {
      breadcrumbs: ["Custom Fields", "Audit History"],
      searchPlaceholder: "Search audit logs...",
    };
  }
  if (pathname.startsWith("/settings")) {
    return {
      breadcrumbs: ["Custom Fields", "Settings"],
      searchPlaceholder: "Search configuration...",
    };
  }
  return {
    breadcrumbs: ["Custom Fields", "Overview"],
    searchPlaceholder: "Search fields, groups, forms...",
  };
}
