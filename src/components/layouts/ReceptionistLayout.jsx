import React from 'react';
import { Bed, UserCheck } from 'lucide-react';
import PortalShell from './PortalShell';
import {
  RECEPTIONIST_NAV_GROUPS,
  RECEPTIONIST_ROUTE_TITLES,
} from '../../config/navigation/receptionistNavigation';
import { receptionistTopbarConfig } from '../../config/navigation/topbarConfig';

export default function ReceptionistLayout() {
  return (
    <PortalShell
      role="receptionist"
      navGroups={RECEPTIONIST_NAV_GROUPS}
      routeTitles={RECEPTIONIST_ROUTE_TITLES}
      topbarConfig={receptionistTopbarConfig}
      overflowActions={[
        {
          id: 'rec-queue',
          label: 'Walk-in Queue',
          path: '/receptionist/check-in',
          icon: UserCheck,
        },
        {
          id: 'rec-beds',
          label: 'Bed Availability',
          path: '/receptionist/beds',
          icon: Bed,
        },
      ]}
    />
  );
}
