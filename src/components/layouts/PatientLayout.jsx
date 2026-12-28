import React from 'react';
import { Stethoscope } from 'lucide-react';
import PortalShell from './PortalShell';
import {
  PATIENT_NAV_GROUPS,
  PATIENT_ROUTE_TITLES,
} from '../../config/navigation/patientNavigation';
import { patientTopbarConfig } from '../../config/navigation/topbarConfig';

export default function PatientLayout() {
  return (
    <PortalShell
      role="patient"
      navGroups={PATIENT_NAV_GROUPS}
      routeTitles={PATIENT_ROUTE_TITLES}
      topbarConfig={patientTopbarConfig}
      overflowActions={[
        {
          id: 'pat-find-doctors',
          label: 'Find Doctors',
          path: '/patient/doctors',
          icon: Stethoscope,
        },
      ]}
    />
  );
}
