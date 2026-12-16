'use client';

import { useParams } from 'next/navigation';
import { DashboardViewAccessBoundary } from '@/components/dashboard-shell';
import { ChannelWorkspace } from '@/components/in-app-channels/ChannelWorkspace';

export default function ChannelPage() {
  const params = useParams<{ channelId: string }>();
  return (
    <DashboardViewAccessBoundary module="IN_APP_CHANNELS" access="authenticated">
      <ChannelWorkspace channelId={params.channelId} />
    </DashboardViewAccessBoundary>
  );
}
