'use client';

import { useEffect, useState } from 'react';
import { FileText, Heart, Users, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { DashboardMetrics } from '@/types';
import { formatNumber } from '@/utils/format';

const metricCards = [
  { key: 'totalPosts', label: 'Posts', icon: FileText },
  { key: 'totalLikes', label: 'Curtidas recebidas', icon: Heart },
  { key: 'totalFollowers', label: 'Seguidores', icon: Users },
  { key: 'totalFollowing', label: 'Seguindo', icon: UserPlus },
] as const;

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((json) => setMetrics(json.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {metricCards.map(({ key, label, icon: Icon }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <p className="text-2xl font-bold">
                  {formatNumber(metrics?.[key] ?? 0)}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
