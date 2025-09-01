import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Users, Search, UserPlus, UserCheck, MessageCircle, Filter,
  MapPin, GraduationCap, Briefcase, Calendar, User, Eye,
  Clock, Star, TrendingUp, Network, Heart, Send
} from 'lucide-react';

interface NetworkUser {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  userType: 'student' | 'graduate' | 'teacher' | 'company' | 'admin';
  profileImageUrl?: string;
  bio?: string;
  currentPosition?: string;
  company?: string;
  major?: string;
  graduationYear?: number;
  location?: string;
  skills?: string[];
  isFollowing?: boolean;
  mutualConnections?: number;
  profileViews?: number;
  createdAt: string;
  lastActive?: string;
}

interface ConnectionRequest {
  id: string;
  requester: NetworkUser;
  recipient: NetworkUser;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  createdAt: string;
}

interface NetworkStats {
  totalConnections: number;
  pendingRequests: number;
  mutualConnections: number;
  profileViews: number;
  networkGrowthRate: number;
}

export function UserConnectionSystem() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('discover');
  const [users, setUsers] = useState<NetworkUser[]>([]);
  const [connections, setConnections] = useState<NetworkUser[]>([]);
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<NetworkUser | null>(null);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchNetworkData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, userTypeFilter, locationFilter, skillFilter]);

  const fetchNetworkData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchDiscoverUsers(),
        fetchConnections(),
        fetchConnectionRequests(),
        fetchNetworkStats(),
      ]);
    } catch (error) {
      toast({
        title: '오류',
        description: '네트워크 데이터를 불러오는데 실패했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDiscoverUsers = async () => {
    try {
      const response = await apiRequest('/api/network/discover', 'GET');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching discover users:', error);
    }
  };

  const fetchConnections = async () => {
    try {
      const response = await apiRequest('/api/network/connections', 'GET');
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    }
  };

  const fetchConnectionRequests = async () => {
    try {
      const response = await apiRequest('/api/network/requests', 'GET');
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching connection requests:', error);
    }
  };

  const fetchNetworkStats = async () => {
    try {
      const response = await apiRequest('/api/network/stats', 'GET');
      if (response.ok) {
        const data = await response.json();
        setNetworkStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching network stats:', error);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.currentPosition?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (userTypeFilter !== 'all') {
      filtered = filtered.filter(user => user.userType === userTypeFilter);
    }

    if (locationFilter !== 'all') {
      filtered = filtered.filter(user => user.location?.includes(locationFilter));
    }

    if (skillFilter !== 'all' && skillFilter) {
      filtered = filtered.filter(user => 
        user.skills?.some(skill => skill.toLowerCase().includes(skillFilter.toLowerCase()))
      );
    }

    setUsers(filtered);
  };

  const handleFollowUser = async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;

      const endpoint = user.isFollowing 
        ? `/api/users/${userId}/unfollow`
        : `/api/users/${userId}/follow`;
      
      const response = await apiRequest(endpoint, 'POST');
      if (response.ok) {
        setUsers(prev => prev.map(u => 
          u.id === userId 
            ? { ...u, isFollowing: !u.isFollowing }
            : u
        ));
        
        toast({
          title: '성공',
          description: user.isFollowing ? '팔로우를 취소했습니다.' : '팔로우했습니다.',
        });
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '팔로우 처리에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const handleConnectionRequest = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      const response = await apiRequest(`/api/network/requests/${requestId}/${action}`, 'POST');
      if (response.ok) {
        setRequests(prev => prev.filter(req => req.id !== requestId));
        
        if (action === 'accept') {
          // 연결 목록에 추가
          const acceptedRequest = requests.find(req => req.id === requestId);
          if (acceptedRequest) {
            setConnections(prev => [...prev, acceptedRequest.requester]);
          }
        }
        
        toast({
          title: '성공',
          description: action === 'accept' ? '연결 요청을 수락했습니다.' : '연결 요청을 거절했습니다.',
        });
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '연결 요청 처리에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const handleSendConnectionRequest = async (userId: string, message?: string) => {
    try {
      const response = await apiRequest('/api/network/requests', 'POST', {
        recipientId: userId,
        message
      });
      
      if (response.ok) {
        toast({
          title: '성공',
          description: '연결 요청을 보냈습니다.',
        });
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '연결 요청 전송에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const handleSendMessage = async (userId: string, message: string) => {
    try {
      const response = await apiRequest('/api/messages', 'POST', {
        receiverId: userId,
        content: message
      });
      
      if (response.ok) {
        toast({
          title: '성공',
          description: '메시지를 보냈습니다.',
        });
        setIsMessageDialogOpen(false);
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '메시지 전송에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const getUserTypeLabel = (userType: string) => {
    const labels = {
      student: '재학생',
      graduate: '졸업생',
      teacher: '교사',
      company: '기업',
      admin: '관리자'
    };
    return labels[userType as keyof typeof labels] || userType;
  };

  const getUserTypeBadgeColor = (userType: string) => {
    const colors = {
      student: 'bg-blue-100 text-blue-800',
      graduate: 'bg-green-100 text-green-800',
      teacher: 'bg-purple-100 text-purple-800',
      company: 'bg-orange-100 text-orange-800',
      admin: 'bg-red-100 text-red-800'
    };
    return colors[userType as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Network className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold">네트워크</h2>
        </div>
      </div>

      {/* 통계 카드 */}
      {networkStats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-blue-600" />
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{networkStats.totalConnections}</p>
                  <p className="text-xs text-muted-foreground">총 연결</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-yellow-600" />
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{networkStats.pendingRequests}</p>
                  <p className="text-xs text-muted-foreground">대기 요청</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Heart className="h-4 w-4 text-red-600" />
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{networkStats.mutualConnections}</p>
                  <p className="text-xs text-muted-foreground">상호 연결</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Eye className="h-4 w-4 text-green-600" />
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{networkStats.profileViews}</p>
                  <p className="text-xs text-muted-foreground">프로필 조회</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-purple-600" />
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{networkStats.networkGrowthRate}%</p>
                  <p className="text-xs text-muted-foreground">성장률</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 탭 시스템 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discover" data-testid="tab-discover">
            <Search className="w-4 h-4 mr-2" />
            사용자 발견
          </TabsTrigger>
          <TabsTrigger value="connections" data-testid="tab-connections">
            <Users className="w-4 h-4 mr-2" />
            내 연결
          </TabsTrigger>
          <TabsTrigger value="requests" data-testid="tab-requests">
            <Clock className="w-4 h-4 mr-2" />
            연결 요청 {requests.length > 0 && <Badge className="ml-1 text-xs">{requests.length}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-4">
          <DiscoverTab
            users={users}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            userTypeFilter={userTypeFilter}
            setUserTypeFilter={setUserTypeFilter}
            locationFilter={locationFilter}
            setLocationFilter={setLocationFilter}
            skillFilter={skillFilter}
            setSkillFilter={setSkillFilter}
            onFollowUser={handleFollowUser}
            onSendConnectionRequest={handleSendConnectionRequest}
            onViewProfile={(user) => {
              setSelectedUser(user);
              setIsProfileDialogOpen(true);
            }}
            onSendMessage={(user) => {
              setSelectedUser(user);
              setIsMessageDialogOpen(true);
            }}
            isLoading={isLoading}
          />
        </TabsContent>

        <TabsContent value="connections" className="space-y-4">
          <ConnectionsTab 
            connections={connections} 
            onSendMessage={(user) => {
              setSelectedUser(user);
              setIsMessageDialogOpen(true);
            }}
          />
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <RequestsTab 
            requests={requests} 
            onHandleRequest={handleConnectionRequest}
          />
        </TabsContent>
      </Tabs>

      {/* 프로필 다이얼로그 */}
      <UserProfileDialog
        isOpen={isProfileDialogOpen}
        onOpenChange={setIsProfileDialogOpen}
        user={selectedUser}
        onFollowUser={handleFollowUser}
        onSendMessage={(user) => {
          setSelectedUser(user);
          setIsMessageDialogOpen(true);
          setIsProfileDialogOpen(false);
        }}
      />

      {/* 메시지 다이얼로그 */}
      <MessageDialog
        isOpen={isMessageDialogOpen}
        onOpenChange={setIsMessageDialogOpen}
        recipient={selectedUser}
        onSend={handleSendMessage}
      />
    </div>
  );
}

// 사용자 발견 탭
interface DiscoverTabProps {
  users: NetworkUser[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  userTypeFilter: string;
  setUserTypeFilter: (type: string) => void;
  locationFilter: string;
  setLocationFilter: (location: string) => void;
  skillFilter: string;
  setSkillFilter: (skill: string) => void;
  onFollowUser: (userId: string) => void;
  onSendConnectionRequest: (userId: string, message?: string) => void;
  onViewProfile: (user: NetworkUser) => void;
  onSendMessage: (user: NetworkUser) => void;
  isLoading: boolean;
}

function DiscoverTab({
  users,
  searchTerm,
  setSearchTerm,
  userTypeFilter,
  setUserTypeFilter,
  locationFilter,
  setLocationFilter,
  skillFilter,
  setSkillFilter,
  onFollowUser,
  onSendConnectionRequest,
  onViewProfile,
  onSendMessage,
  isLoading
}: DiscoverTabProps) {
  return (
    <>
      {/* 검색 및 필터 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>사용자 검색 및 필터</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="search">검색</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="이름, 회사, 직책으로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-users"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="userType">사용자 유형</Label>
              <Select value={userTypeFilter} onValueChange={setUserTypeFilter}>
                <SelectTrigger data-testid="select-user-type-filter">
                  <SelectValue placeholder="유형 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="student">재학생</SelectItem>
                  <SelectItem value="graduate">졸업생</SelectItem>
                  <SelectItem value="teacher">교사</SelectItem>
                  <SelectItem value="company">기업</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="location">지역</Label>
              <Input
                id="location"
                placeholder="지역 입력..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                data-testid="input-location-filter"
              />
            </div>
            
            <div>
              <Label htmlFor="skill">스킬</Label>
              <Input
                id="skill"
                placeholder="스킬 입력..."
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                data-testid="input-skill-filter"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 사용자 목록 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="animate-pulse space-y-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4 mx-auto"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : users.length > 0 ? (
          users.map((user) => (
            <Card key={user.id}>
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  {/* 프로필 이미지 */}
                  <div 
                    className="w-16 h-16 rounded-full bg-gray-200 mx-auto flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
                    onClick={() => onViewProfile(user)}
                  >
                    {user.profileImageUrl ? (
                      <img
                        src={user.profileImageUrl}
                        alt={user.username}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-gray-400" />
                    )}
                  </div>

                  {/* 사용자 정보 */}
                  <div>
                    <h3 
                      className="font-semibold cursor-pointer hover:text-blue-600 transition-colors"
                      onClick={() => onViewProfile(user)}
                    >
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user.username
                      }
                    </h3>
                    <Badge className={`getUserTypeBadgeColor(user.userType)`}>
                      {getUserTypeLabel(user.userType)}
                    </Badge>
                    
                    {user.currentPosition && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {user.currentPosition}
                        {user.company && ` at ${user.company}`}
                      </p>
                    )}
                    
                    {user.bio && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {user.bio}
                      </p>
                    )}
                  </div>

                  {/* 상호 연결 표시 */}
                  {user.mutualConnections && user.mutualConnections > 0 && (
                    <div className="flex items-center justify-center text-xs text-muted-foreground">
                      <Users className="w-3 h-3 mr-1" />
                      <span>{user.mutualConnections}명의 상호 연결</span>
                    </div>
                  )}

                  {/* 스킬 태그 */}
                  {user.skills && user.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 justify-center">
                      {user.skills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {user.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{user.skills.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* 액션 버튼 */}
                  <div className="flex gap-2 justify-center">
                    <Button
                      size="sm"
                      variant={user.isFollowing ? "outline" : "default"}
                      onClick={() => onFollowUser(user.id)}
                      data-testid={`button-follow-${user.id}`}
                    >
                      {user.isFollowing ? (
                        <>
                          <UserCheck className="w-3 h-3 mr-1" />
                          팔로잉
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3 mr-1" />
                          팔로우
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSendMessage(user)}
                      data-testid={`button-message-${user.id}`}
                    >
                      <MessageCircle className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            검색 조건에 맞는 사용자가 없습니다.
          </div>
        )}
      </div>
    </>
  );
}

// 연결 탭
function ConnectionsTab({ 
  connections, 
  onSendMessage 
}: { 
  connections: NetworkUser[];
  onSendMessage: (user: NetworkUser) => void;
}) {
  return (
    <div className="space-y-4">
      {connections.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {connections.map((connection) => (
            <Card key={connection.id}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    {connection.profileImageUrl ? (
                      <img
                        src={connection.profileImageUrl}
                        alt={connection.username}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {connection.firstName && connection.lastName 
                        ? `${connection.firstName} ${connection.lastName}`
                        : connection.username
                      }
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {getUserTypeLabel(connection.userType)}
                    </p>
                    {connection.currentPosition && (
                      <p className="text-xs text-muted-foreground">
                        {connection.currentPosition}
                      </p>
                    )}
                  </div>
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onSendMessage(connection)}
                    data-testid={`button-message-connection-${connection.id}`}
                  >
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            아직 연결된 사용자가 없습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 요청 탭
function RequestsTab({ 
  requests, 
  onHandleRequest 
}: { 
  requests: ConnectionRequest[];
  onHandleRequest: (requestId: string, action: 'accept' | 'reject') => void;
}) {
  return (
    <div className="space-y-4">
      {requests.length > 0 ? (
        requests.map((request) => (
          <Card key={request.id}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                  {request.requester.profileImageUrl ? (
                    <img
                      src={request.requester.profileImageUrl}
                      alt={request.requester.username}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                
                <div className="flex-1">
                  <h3 className="font-semibold">
                    {request.requester.firstName && request.requester.lastName 
                      ? `${request.requester.firstName} ${request.requester.lastName}`
                      : request.requester.username
                    }
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {getUserTypeLabel(request.requester.userType)}
                  </p>
                  {request.message && (
                    <p className="text-sm mt-2 p-2 bg-gray-50 rounded">
                      "{request.message}"
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(request.createdAt).toLocaleDateString('ko-KR')}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => onHandleRequest(request.id, 'accept')}
                    data-testid={`button-accept-${request.id}`}
                  >
                    수락
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onHandleRequest(request.id, 'reject')}
                    data-testid={`button-reject-${request.id}`}
                  >
                    거절
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            새로운 연결 요청이 없습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 사용자 프로필 다이얼로그
interface UserProfileDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: NetworkUser | null;
  onFollowUser: (userId: string) => void;
  onSendMessage: (user: NetworkUser) => void;
}

function UserProfileDialog({ isOpen, onOpenChange, user, onFollowUser, onSendMessage }: UserProfileDialogProps) {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" aria-describedby="user-profile-description">
        <DialogHeader>
          <DialogTitle>프로필</DialogTitle>
          <DialogDescription id="user-profile-description">
            사용자의 상세 프로필 정보를 확인할 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 프로필 헤더 */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt={user.username}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-gray-400" />
              )}
            </div>
            
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {user.firstName && user.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user.username
                }
              </h2>
              <Badge className={getUserTypeBadgeColor(user.userType)}>
                {getUserTypeLabel(user.userType)}
              </Badge>
              
              {user.currentPosition && (
                <p className="text-muted-foreground mt-1">
                  {user.currentPosition}
                  {user.company && ` at ${user.company}`}
                </p>
              )}
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => onFollowUser(user.id)}
                variant={user.isFollowing ? "outline" : "default"}
                data-testid="button-follow-dialog"
              >
                {user.isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 mr-2" />
                    팔로잉
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    팔로우
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => onSendMessage(user)}
                data-testid="button-message-dialog"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                메시지
              </Button>
            </div>
          </div>

          {/* 상세 정보 */}
          <div className="grid gap-4 md:grid-cols-2">
            {user.bio && (
              <div>
                <h3 className="font-semibold mb-2">자기소개</h3>
                <p className="text-sm text-muted-foreground">{user.bio}</p>
              </div>
            )}
            
            {user.skills && user.skills.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">스킬</h3>
                <div className="flex flex-wrap gap-1">
                  {user.skills.map((skill, index) => (
                    <Badge key={index} variant="outline">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {user.location && (
              <div>
                <h3 className="font-semibold mb-2">위치</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {user.location}
                </p>
              </div>
            )}
            
            {user.graduationYear && (
              <div>
                <h3 className="font-semibold mb-2">졸업 정보</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  {user.major} ({user.graduationYear}년)
                </p>
              </div>
            )}
          </div>

          {/* 통계 */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-lg font-bold">{user.mutualConnections || 0}</div>
              <div className="text-sm text-muted-foreground">상호 연결</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">{user.profileViews || 0}</div>
              <div className="text-sm text-muted-foreground">프로필 조회</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">
                {user.lastActive 
                  ? new Date(user.lastActive).toLocaleDateString('ko-KR')
                  : '미확인'
                }
              </div>
              <div className="text-sm text-muted-foreground">마지막 활동</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// 메시지 다이얼로그
interface MessageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  recipient: NetworkUser | null;
  onSend: (userId: string, message: string) => void;
}

function MessageDialog({ isOpen, onOpenChange, recipient, onSend }: MessageDialogProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && recipient) {
      onSend(recipient.id, message);
      setMessage('');
    }
  };

  if (!recipient) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="message-dialog-description">
        <DialogHeader>
          <DialogTitle>
            {recipient.firstName && recipient.lastName 
              ? `${recipient.firstName} ${recipient.lastName}`
              : recipient.username
            }에게 메시지 보내기
          </DialogTitle>
          <DialogDescription id="message-dialog-description">
            개인 메시지를 작성하여 보낼 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="message">메시지</Label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="메시지를 입력하세요..."
              required
              data-testid="textarea-message"
            />
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              취소
            </Button>
            <Button type="submit" data-testid="button-send">
              <Send className="w-4 h-4 mr-2" />
              보내기
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function getUserTypeLabel(userType: string) {
  const labels = {
    student: '재학생',
    graduate: '졸업생',
    teacher: '교사',
    company: '기업',
    admin: '관리자'
  };
  return labels[userType as keyof typeof labels] || userType;
}

function getUserTypeBadgeColor(userType: string) {
  const colors = {
    student: 'bg-blue-100 text-blue-800',
    graduate: 'bg-green-100 text-green-800',
    teacher: 'bg-purple-100 text-purple-800',
    company: 'bg-orange-100 text-orange-800',
    admin: 'bg-red-100 text-red-800'
  };
  return colors[userType as keyof typeof colors] || 'bg-gray-100 text-gray-800';
}