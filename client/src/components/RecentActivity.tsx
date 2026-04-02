import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, TrendingUp, Upload } from "lucide-react";

interface Activity {
  id: string;
  type: "added" | "updated" | "sold";
  cardName: string;
  timestamp: string;
  value?: number;
}

interface RecentActivityProps {
  activities: Activity[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case "added":
        return <Upload className="h-4 w-4" />;
      case "updated":
        return <TrendingUp className="h-4 w-4" />;
      case "sold":
        return <Package className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "added":
        return "Added";
      case "updated":
        return "Updated";
      case "sold":
        return "Sold";
      default:
        return type;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between p-3 rounded-lg border hover-elevate"
              data-testid={`activity-${activity.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1">{getIcon(activity.type)}</div>
                <div>
                  <p className="font-medium text-sm">{activity.cardName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {getTypeLabel(activity.type)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {activity.timestamp}
                    </span>
                  </div>
                </div>
              </div>
              {activity.value && (
                <p className="text-sm font-semibold">${activity.value}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
