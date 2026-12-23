import type { UserSessionDto } from "@/dto/auth.dto";

export function hasPermission(
  user: UserSessionDto | null | undefined,
  permission?: string,
): boolean {
  if (!permission) return true;
  if (!user) return false;
  if (user.isAdmin) return true;
  return user.permissions?.includes(permission) ?? false;
}

export function canAccessRoute(
  user: UserSessionDto | null | undefined,
  routeKey?: string,
): boolean {
  if (!routeKey) return true;
  if (!user) return false;
  if (user.isAdmin) return true;

  const routePermission = routeKey;
  if (user.permissions?.includes(routePermission)) return true;
  if (user.pathWebs?.includes(routePermission)) return true;

  return false;
}

export function filterMenuByPermission<
  T extends { key?: string; children?: T[] },
>(items: T[], user: UserSessionDto | null | undefined): T[] {
  if (!user || user.isAdmin) return items;

  return items
    .map((item) => {
      if (item.children?.length) {
        const children = filterMenuByPermission(item.children, user);
        if (!children.length) return null;
        return { ...item, children };
      }

      if (!item.key) return item;
      return canAccessRoute(user, item.key) ? item : null;
    })
    .filter(Boolean) as T[];
}
