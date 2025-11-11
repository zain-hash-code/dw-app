import React, { useEffect, useState, useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { fetchOverviewData } from "@/services/admin/bookkeepingService"; // Ensure correct path to your service

const OverviewChart = () => {
  const [activeChart, setActiveChart] = useState("revenues");
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    // Fetch the overview data when the component mounts
    fetchOverviewData()
      .then((data) => {
        setChartData(data);
      })
      .catch((error) => {
        console.error("Error fetching overview data:", error);
      });
  }, []);

  const total = useMemo(
    () => ({
      revenues: chartData.reduce((acc, curr) => acc + curr.revenues, 0),
      payments: chartData.reduce((acc, curr) => acc + curr.payments, 0),
    }),
    [chartData]
  );

  return (
    <div>
      <Card>
        <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row">
          <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
            <CardTitle className="flex items-center">Overview</CardTitle>
            <CardDescription>
              Showing overview of revenue & payments for the last 3 months
            </CardDescription>
          </div>
          <div className="flex">
            {["revenues", "payments"].map((key) => (
              <button
                key={key}
                data-active={activeChart === key}
                className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-l sm:border-t-0 sm:px-8 sm:py-6"
                onClick={() => setActiveChart(key)}
              >
                <span className="text-xs text-muted-foreground">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
                <span className="text-lg font-bold leading-none sm:text-3xl">
                  ${total[key].toLocaleString()}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="px-2 sm:p-4">
          <ChartContainer
            config={chartData}
            className="aspect-auto h-[250px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{
                left: 12,
                right: 12,
              }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    className="w-[150px]"
                    nameKey={activeChart}
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                    }}
                  />
                }
              />
              <Bar dataKey={activeChart} fill={`var(--color-${activeChart})`} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewChart;
