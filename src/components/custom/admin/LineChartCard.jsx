"use client";

import React, { useEffect, useState } from "react";
import {
  LineChart,
  CartesianGrid,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardDescription,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { fetchCardChartData } from "@/services/admin/bookkeepingService";

const LineChartCard = ({ type, title, unit }) => {
  const [chartData, setChartData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCardChartData()
      .then((response) => {
        const { data, totals } = response;
        setChartData(data);
        setTotal(totals[type]);
        setLoading(false); // Data fetched successfully
      })
      .catch((error) => {
        console.error("Error fetching chart data:", error);
        setLoading(false); // Stop loading even if there's an error
      });
  }, [type]);

  const chartConfig = {
    [type]: {
      label: type.charAt(0).toUpperCase() + type.slice(1),
      color:
        type === "revenues" ? "hsl(var(--chart-1))" : "hsl(var(--chart-2))",
    },
  };

  if (loading) {
    return (
      <Card className="flex flex-col lg:max-w-md">
        <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2 [&>div]:flex-1">
          <div>
            <CardDescription>{title}</CardDescription>
            <CardTitle className="flex items-baseline gap-1 text-4xl tabular-nums">
              <Skeleton className="h-6 w-24" />
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex flex-1 items-center justify-center">
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col lg:max-w-md">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2 [&>div]:flex-1">
        <div>
          <CardDescription>{title}</CardDescription>
          <CardTitle className="flex items-baseline gap-1 text-2xl tabular-nums">
            <span className="text-sm font-normal tracking-normal text-muted-foreground">
              {unit}
            </span>{" "}
            {total.toLocaleString()}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex p-0 flex-1 items-center pt-5 px-3">
        <div style={{ width: "100%", minHeight: "200px" }}>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={4}
                  tick={{ fontSize: 9 }}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  hide
                  tickFormatter={(value) => `$${value}`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => `$${value.toLocaleString()}`}
                      indicator="dot"
                      labelFormatter={(label) => label}
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey={type}
                  stroke={chartConfig[type].color}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default LineChartCard;
