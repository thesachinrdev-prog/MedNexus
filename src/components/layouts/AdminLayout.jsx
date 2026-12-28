import React from 'react';
import PortalShell from './PortalShell';
import {
  ADMIN_NAV_GROUPS,
  ADMIN_ROUTE_TITLES,
} from '../../config/navigation/adminNavigation';
import { adminTopbarConfig } from '../../config/navigation/topbarConfig';

export default function AdminLayout() {
  return (
    <PortalShell
      role="admin"
      navGroups={ADMIN_NAV_GROUPS}
      routeTitles={ADMIN_ROUTE_TITLES}
      topbarConfig={adminTopbarConfig}
    />
  );
}
