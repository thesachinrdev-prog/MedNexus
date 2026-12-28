import React from 'react';
import { Plus } from 'lucide-react';
import PortalShell from './PortalShell';
import {
  DOCTOR_NAV_GROUPS,
  DOCTOR_ROUTE_TITLES,
} from '../../config/navigation/doctorNavigation';
import { doctorTopbarConfig } from '../../config/navigation/topbarConfig';

export default function DoctorLayout() {
  return (
    <PortalShell
      role="doctor"
      navGroups={DOCTOR_NAV_GROUPS}
      routeTitles={DOCTOR_ROUTE_TITLES}
      topbarConfig={doctorTopbarConfig}
      overflowActions={[
        {
          id: 'doc-consult',
          label: 'Open Consultation',
          path: '/doctor/consultations',
          icon: Plus,
        },
      ]}
    />
  );
}
