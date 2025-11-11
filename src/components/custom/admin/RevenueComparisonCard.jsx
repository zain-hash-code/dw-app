"use client";

import React, { useEffect, useState } from "react";
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchRevenueComparison } from "@/services/admin/bookkeepingService";

const RevenueComparisonCard = () => {
  const [revenueData, setRevenueData] = useState([
    { date: "Current", revenue: 0 },
    { date: "Previous", revenue: 0 },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRevenueComparison()
      .then((data) => {
        setRevenueData([
          { date: "Current", revenue: data.currentMonth },
          { date: "Previous", revenue: data.previousMonth },
        ]);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching revenue data:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <Card className="max-w-xs">
        <CardHeader>
          <CardTitle>Revenue Comparison</CardTitle>
          <CardDescription>
            Compare current month revenue to last month.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid auto-rows-min gap-2">
            <div className="flex items-baseline gap-1 text-2xl font-bold tabular-nums leading-none">
              <Skeleton className="h-8 w-20" />
              <span className="text-sm font-normal text-muted-foreground">
                revenue
              </span>
            </div>
            <Skeleton className="h-[32px] w-full" />
          </div>
          <div className="grid auto-rows-min gap-2">
            <div className="flex items-baseline gap-1 text-2xl font-bold tabular-nums leading-none">
              <Skeleton className="h-8 w-20" />
              <span className="text-sm font-normal text-muted-foreground">
                revenue
              </span>
            </div>
            <Skeleton className="h-[32px] w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Revenue Comparison</CardTitle>
        <CardDescription>
          Compare current month revenue to last month.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {revenueData.map((entry, index) => (
          <div className="grid auto-rows-min gap-2" key={index}>
            <div className="flex items-baseline gap-1 text-2xl font-bold tabular-nums leading-none">
              ${entry.revenue.toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">
                revenue
              </span>
            </div>
            <ChartContainer
              config={{
                revenue: {
                  label: "Revenue",
                  color:
                    entry.date === "Current"
                      ? "hsl(var(--chart-1))"
                      : "hsl(var(--muted))",
                },
              }}
              className="aspect-auto h-[32px] w-full"
            >
              <BarChart
                accessibilityLayer
                layout="vertical"
                margin={{
                  left: 0,
                  top: 0,
                  right: 0,
                  bottom: 0,
                }}
                data={[entry]}
              >
                <Bar
                  dataKey="revenue"
                  fill="var(--color-revenue)"
                  radius={4}
                  barSize={32}
                >
                  <LabelList
                    position="insideLeft"
                    dataKey="date"
                    offset={8}
                    fontSize={12}
                    fill={
                      entry.date === "Current"
                        ? "white"
                        : "hsl(var(--muted-foreground))"
                    }
                  />
                </Bar>
                <YAxis dataKey="date" type="category" tickCount={1} hide />
                <XAxis dataKey="revenue" type="number" hide />
              </BarChart>
            </ChartContainer>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default RevenueComparisonCard;
