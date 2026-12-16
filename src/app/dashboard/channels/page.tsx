'use client';

import { DashboardViewAccessBoundary } from '@/components/dashboard-shell';
import { ChannelWorkspace } from '@/components/in-app-channels/ChannelWorkspace';

export default function ChannelsPage() {
  return (
    <DashboardViewAccessBoundary module="IN_APP_CHANNELS" access="authenticated">
      <ChannelWorkspace />
    </DashboardViewAccessBoundary>
  );
}
