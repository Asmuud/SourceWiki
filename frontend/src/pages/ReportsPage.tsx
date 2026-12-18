
import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  RefreshCw,
} from 'lucide-react';
import { reportsApi } from '../lib/api';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Button } from '../components/ui/button';

interface ReportData {
  summary: {
    totalSubmissions: number;
    approvedSubmissions: number;
    rejectedSubmissions: number;
    pendingSubmissions: number;
    newUsers: number;
    activeCountries: number;
    approvalRate: number;
  };
  breakdown: {
    timeline: Array<{ _id: { date: string }; count: number }>;
    byCountry: Array<{
      _id: string;
      submissions: number;
      approved: number;
    }>;
  };
}

const STATUS_COLORS = ['#16a34a', '#dc2626', '#eab308'];

const ReportsPage: React.FC = () => {
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(thirtyDaysAgo);
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await reportsApi.getOverview({
        startDate: `${startDate}T00:00:00.000Z`,
        endDate: `${endDate}T23:59:59.999Z`,
      });

      setReport(response as ReportData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load reports.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const timelineData =
    report?.breakdown?.timeline?.map((item) => ({
      date: item._id.date,
      submissions: Number(item.count),
    })) || [];

  const countryData =
    report?.breakdown?.byCountry?.map((item) => ({
      country: item._id,
      submissions: Number(item.submissions),
    })) || [];

  const statusData = report
    ? [
        {
          name: 'Approved',
          value: report.summary.approvedSubmissions,
        },
        {
          name: 'Rejected',
          value: report.summary.rejectedSubmissions,
        },
        {
          name: 'Pending',
          value: report.summary.pendingSubmissions,
        },
      ]
    : [];

  const stats = [
    {
      title: 'Total Submissions',
      value: report?.summary.totalSubmissions ?? 0,
      icon: FileText,
      color: 'text-blue-600',
    },
    {
      title: 'Approved',
      value: report?.summary.approvedSubmissions ?? 0,
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      title: 'Rejected',
      value: report?.summary.rejectedSubmissions ?? 0,
      icon: XCircle,
      color: 'text-red-600',
    },
    {
      title: 'Pending',
      value: report?.summary.pendingSubmissions ?? 0,
      icon: Clock,
      color: 'text-yellow-600',
    },
    {
      title: 'New Users',
      value: report?.summary.newUsers ?? 0,
      icon: Users,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Reports & Analytics</h1>
            <p className="text-muted-foreground mt-1">
              Monitor submissions and verification performance.
            </p>
          </div>

          <Button
            onClick={loadReport}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Reports
          </Button>
        </div>

        <Card className="mb-8">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
              <div className="flex-1">
                <label className="text-sm font-medium block mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border rounded-md p-2 bg-background"
                />
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium block mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  max={today}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border rounded-md p-2 bg-background"
                />
              </div>

              <Button onClick={loadReport} disabled={loading}>
                <Calendar className="h-4 w-4 mr-2" />
                Apply Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="border border-red-300 bg-red-50 text-red-700 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">
            Loading reports...
          </div>
        ) : report ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <Card key={stat.title}>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            {stat.title}
                          </p>
                          <p className="text-2xl font-bold mt-2">
                            {stat.value.toLocaleString()}
                          </p>
                        </div>
                        <Icon className={`h-7 w-7 ${stat.color}`} />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Submissions Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="submissions"
                        name="Submissions"
                        stroke="#6366f1"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Submissions by Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label
                        >
                          {statusData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[index]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Submissions by Country</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={countryData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="country" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="submissions"
                          name="Submissions"
                          fill="#6366f1"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Approval Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-green-600">
                  {report.summary.approvalRate}%
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Percentage of submissions approved during the selected period.
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No report data available.
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
