import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  Activity, 
  Users,
  Briefcase,
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  LineChart,
  Zap,
  Bell,
  Settings,
  Monitor,
  Globe,
  School,
  Award,
  Building2,
  UserPlus,
  MessageSquare,
  Heart,
  Share2,
  FileText,
  Trophy
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  newUsersToday: number;
  totalJobs: number;
  newJobsToday: number;
  totalApplications: number;
  successfulPlacements: number;
  systemUptime: string;
  responseTime: number;
  errorRate: number;
  lastUpdated: string;
}

interface ServiceMetrics {
  serviceName: string;
  icon: string;
  activeUsers: number;
  dailyUsage: number;
  weeklyGrowth: number;
  status: 'healthy' | 'warning' | 'error';
  responseTime: number;
  uptime: number;
  issues: number;
}

interface RealtimeActivity {
  id: string;
  type: 'login' | 'job_search' | 'application' | 'networking' | 'success_story' | 'ai_recommendation';
  user: string;
  action: string;
  timestamp: string;
  location?: string;
}

interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
}

export default function MonitoringPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [serviceMetrics, setServiceMetrics] = useState<ServiceMetrics[]>([]);
  const [realtimeActivities, setRealtimeActivities] = useState<RealtimeActivity[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(10); // seconds

  useEffect(() => {
    fetchMonitoringData();
    
    if (autoRefresh) {
      const interval = setInterval(fetchMonitoringData, refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const fetchMonitoringData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchSystemStats(),
        fetchServiceMetrics(),
        fetchRealtimeActivities(),
        fetchAlerts()
      ]);
    } catch (error) {
      console.error('Failed to fetch monitoring data:', error);
      // Load demo data on error
      setStats(getDemoSystemStats());
      setServiceMetrics(getDemoServiceMetrics());
      setRealtimeActivities(getDemoRealtimeActivities());
      setAlerts(getDemoAlerts());
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemStats = async () => {
    try {
      const res = await apiRequest('/api/monitoring/stats', { method: 'GET' });
      const data = await res.json();
      setStats(data.stats || getDemoSystemStats());
    } catch (error) {
      setStats(getDemoSystemStats());
    }
  };

  const fetchServiceMetrics = async () => {
    try {
      const res = await apiRequest('/api/monitoring/services', { method: 'GET' });
      const data = await res.json();
      setServiceMetrics(data.metrics || getDemoServiceMetrics());
    } catch (error) {
      setServiceMetrics(getDemoServiceMetrics());
    }
  };

  const fetchRealtimeActivities = async () => {
    try {
      const res = await apiRequest('/api/monitoring/activities', { method: 'GET' });
      const data = await res.json();
      setRealtimeActivities(data.activities || getDemoRealtimeActivities());
    } catch (error) {
      setRealtimeActivities(getDemoRealtimeActivities());
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await apiRequest('/api/monitoring/alerts', { method: 'GET' });
      const data = await res.json();
      setAlerts(data.alerts || getDemoAlerts());
    } catch (error) {
      setAlerts(getDemoAlerts());
    }
  };

  const getDemoSystemStats = (): SystemStats => {
    return {
      totalUsers: 2847,
      activeUsers: 456,
      newUsersToday: 23,
      totalJobs: 1289,
      newJobsToday: 47,
      totalApplications: 5634,
      successfulPlacements: 892,
      systemUptime: '99.97%',
      responseTime: 245,
      errorRate: 0.03,
      lastUpdated: new Date().toLocaleTimeString()
    };
  };

  const getDemoServiceMetrics = (): ServiceMetrics[] => {
    return [
      {
        serviceName: '취업정보',
        icon: '💼',
        activeUsers: 234,
        dailyUsage: 1456,
        weeklyGrowth: 12.5,
        status: 'healthy',
        responseTime: 180,
        uptime: 99.98,
        issues: 0
      },
      {
        serviceName: '동문 네트워킹',
        icon: '👥',
        activeUsers: 189,
        dailyUsage: 867,
        weeklyGrowth: 8.3,
        status: 'healthy',
        responseTime: 220,
        uptime: 99.95,
        issues: 0
      },
      {
        serviceName: '진로상담',
        icon: '🎯',
        activeUsers: 78,
        dailyUsage: 234,
        weeklyGrowth: 15.7,
        status: 'warning',
        responseTime: 340,
        uptime: 99.89,
        issues: 1
      },
      {
        serviceName: '평생교육',
        icon: '📚',
        activeUsers: 156,
        dailyUsage: 445,
        weeklyGrowth: 22.1,
        status: 'healthy',
        responseTime: 190,
        uptime: 99.97,
        issues: 0
      },
      {
        serviceName: 'AI 추천',
        icon: '🤖',
        activeUsers: 312,
        dailyUsage: 1123,
        weeklyGrowth: 45.6,
        status: 'healthy',
        responseTime: 89,
        uptime: 99.99,
        issues: 0
      }
    ];
  };

  const getDemoRealtimeActivities = (): RealtimeActivity[] => {
    const now = new Date();
    return [
      {
        id: '1',
        type: 'job_search',
        user: '김취준',
        action: '삼성전자 채용정보 조회',
        timestamp: new Date(now.getTime() - 5000).toLocaleTimeString(),
        location: '전주'
      },
      {
        id: '2',
        type: 'networking',
        user: '이동문',
        action: '동문 네트워킹 게시글 작성',
        timestamp: new Date(now.getTime() - 12000).toLocaleTimeString(),
        location: '서울'
      },
      {
        id: '3',
        type: 'application',
        user: '박지원',
        action: 'LG전자 인턴십 지원',
        timestamp: new Date(now.getTime() - 18000).toLocaleTimeString(),
        location: '부산'
      },
      {
        id: '4',
        type: 'ai_recommendation',
        user: '최학생',
        action: 'AI 맞춤 추천 조회',
        timestamp: new Date(now.getTime() - 25000).toLocaleTimeString(),
        location: '대구'
      },
      {
        id: '5',
        type: 'success_story',
        user: '정성공',
        action: '성공 스토리 "창업 성공기" 발행',
        timestamp: new Date(now.getTime() - 35000).toLocaleTimeString(),
        location: '광주'
      }
    ];
  };

  const getDemoAlerts = (): Alert[] => {
    return [
      {
        id: '1',
        type: 'warning',
        title: '진로상담 서비스 응답 지연',
        message: '평균 응답 시간이 300ms를 초과했습니다.',
        timestamp: '14:23',
        resolved: false
      },
      {
        id: '2',
        type: 'info',
        title: '신규 사용자 급증',
        message: '오늘 신규 가입자가 평소 대비 150% 증가했습니다.',
        timestamp: '13:45',
        resolved: true
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      healthy: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800'
    };

    const labels = {
      healthy: '정상',
      warning: '주의',
      error: '오류'
    };

    const icons = {
      healthy: <CheckCircle className="w-3 h-3 mr-1" />,
      warning: <AlertTriangle className="w-3 h-3 mr-1" />,
      error: <AlertTriangle className="w-3 h-3 mr-1" />
    };

    return (
      <Badge className={`${styles[status as keyof typeof styles]} flex items-center`}>
        {icons[status as keyof typeof icons]}
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'login': return <UserPlus className="w-4 h-4 text-blue-500" />;
      case 'job_search': return <Briefcase className="w-4 h-4 text-green-500" />;
      case 'application': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'networking': return <Users className="w-4 h-4 text-pink-500" />;
      case 'success_story': return <Heart className="w-4 h-4 text-red-500" />;
      case 'ai_recommendation': return <Zap className="w-4 h-4 text-orange-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info': return <Bell className="w-4 h-4 text-blue-500" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="monitoring-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Monitor className="w-8 h-8 mr-3 text-blue-600" />
                실시간 모니터링
              </h1>
              <p className="text-gray-600 mt-2">
                꿈틀 플랫폼의 실시간 현황과 성능을 모니터링합니다
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">자동 새로고침</span>
                <Button
                  size="sm"
                  variant={autoRefresh ? "default" : "outline"}
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  data-testid="button-auto-refresh"
                >
                  <RefreshCw className={`w-4 h-4 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
                  {autoRefresh ? `${refreshInterval}초` : '꺼짐'}
                </Button>
              </div>
              <Button 
                size="sm" 
                onClick={fetchMonitoringData}
                data-testid="button-manual-refresh"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                새로고침
              </Button>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">시스템 정상</span>
              </div>
              <div className="text-sm text-gray-600">
                가동률: {stats?.systemUptime}
              </div>
              <div className="text-sm text-gray-600">
                응답시간: {stats?.responseTime}ms
              </div>
            </div>
            <div className="text-sm text-gray-500">
              마지막 업데이트: {stats?.lastUpdated}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">전체 현황</TabsTrigger>
            <TabsTrigger value="services">서비스별</TabsTrigger>
            <TabsTrigger value="activity">실시간 활동</TabsTrigger>
            <TabsTrigger value="alerts">알림/경고</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">전체 사용자</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats?.totalUsers.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600 flex items-center mt-1">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        +{stats?.newUsersToday} 오늘
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">활성 사용자</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats?.activeUsers.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">현재 접속중</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Activity className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">총 채용공고</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats?.totalJobs.toLocaleString()}
                      </p>
                      <p className="text-sm text-blue-600 flex items-center mt-1">
                        <TrendingUp className="w-4 h-4 mr-1" />
                        +{stats?.newJobsToday} 오늘
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">성공 취업</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats?.successfulPlacements.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600 mt-1">
                        취업률 {Math.round((stats?.successfulPlacements || 0) / (stats?.totalApplications || 1) * 100)}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    일별 사용자 증가
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
                    <div className="text-center">
                      <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">차트 데이터 로딩중...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PieChart className="w-5 h-5 mr-2" />
                    서비스별 이용률
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
                    <div className="text-center">
                      <PieChart className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">차트 데이터 로딩중...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="services" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {serviceMetrics.map((service) => (
                <Card key={service.serviceName} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{service.icon}</span>
                        <h3 className="font-semibold text-lg">{service.serviceName}</h3>
                      </div>
                      {getStatusBadge(service.status)}
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">활성 사용자</span>
                        <span className="font-semibold">{service.activeUsers}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">일일 사용량</span>
                        <span className="font-semibold">{service.dailyUsage.toLocaleString()}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">주간 성장률</span>
                        <div className="flex items-center">
                          <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                          <span className="font-semibold text-green-600">
                            +{service.weeklyGrowth}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">응답시간</span>
                        <span className="font-semibold">{service.responseTime}ms</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">가동률</span>
                        <span className="font-semibold">{service.uptime}%</span>
                      </div>

                      {service.issues > 0 && (
                        <div className="mt-3 p-2 bg-yellow-50 rounded">
                          <span className="text-xs text-yellow-700">
                            ⚠️ {service.issues}개 이슈 발생중
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    실시간 사용자 활동
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-500">실시간 업데이트</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {realtimeActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="flex-shrink-0">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{activity.user}</span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-gray-600">{activity.action}</span>
                        </div>
                        {activity.location && (
                          <div className="flex items-center space-x-1 mt-1">
                            <Globe className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500">{activity.location}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <div className="text-xs text-gray-500">{activity.timestamp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <div className="space-y-4">
              {alerts.map((alert) => (
                <Card key={alert.id} className={`border-l-4 ${
                  alert.type === 'error' ? 'border-l-red-500' : 
                  alert.type === 'warning' ? 'border-l-yellow-500' : 
                  'border-l-blue-500'
                }`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {getAlertIcon(alert.type)}
                        </div>
                        <div>
                          <h4 className="font-semibold">{alert.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <span className="text-xs text-gray-500">{alert.timestamp}</span>
                            <Badge variant={alert.resolved ? "secondary" : "destructive"}>
                              {alert.resolved ? '해결됨' : '진행중'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {!alert.resolved && (
                        <Button size="sm" variant="outline">
                          해결하기
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </div>
    </div>
  );
}