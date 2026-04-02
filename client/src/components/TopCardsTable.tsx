import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TopCard {
  id: string;
  name: string;
  set: string;
  condition: string;
  value: number;
  change: number;
  imageUrl: string;
}

interface TopCardsTableProps {
  cards: TopCard[];
}

export default function TopCardsTable({ cards }: TopCardsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Value Cards</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Set</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead className="text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cards.map((card) => (
              <TableRow key={card.id} className="hover-elevate" data-testid={`table-row-${card.id}`}>
                <TableCell>
                  <img
                    src={card.imageUrl}
                    alt={card.name}
                    className="w-12 h-16 object-cover rounded"
                  />
                </TableCell>
                <TableCell className="font-medium">{card.name}</TableCell>
                <TableCell className="text-muted-foreground">{card.set}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{card.condition}</Badge>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  ${card.value.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {card.change >= 0 ? (
                      <>
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        <span className="text-green-600">+{card.change}%</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="h-3 w-3 text-red-600" />
                        <span className="text-red-600">{card.change}%</span>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
