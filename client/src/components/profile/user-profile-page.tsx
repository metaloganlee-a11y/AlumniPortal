import { useState, useEffect } from 'react';
import { useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  User, UserCheck, UserPlus, MessageCircle, Phone, Mail, MapPin, 
  Calendar, Briefcase, GraduationCap, Award, Edit, Settings,
  Users, Heart, Star, Building, BookOpen, Eye, Clock
} from 'lucide-react';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  userType: 'student' | 'graduate' | 'teacher' | 'company' | 'admin';
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  bio?: string;
  profileImageUrl?: string;
  graduationYear?: number;
  major?: string;
  currentPosition?: string;
  company?: string;
  skills?: string[];
  achievements?: string[];
  socialLinks?: {
    linkedin?: string;
    github?: string;
    website?: string;
  };
  isFollowing?: boolean;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  createdAt: string;
}

interface UserStats {
  postsCount: number;
  connectionsCount: number;
  profileViews: number;
  achievementsCount: number;
}

interface UserConnection {
  id: string;
  follower: UserProfile;
  following: UserProfile;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

interface UserPost {
  id: string;
  title: string;
  content: string;
  category: string;
  viewCount: number;
  createdAt: string;
  isPublished: boolean;
}

export function UserProfilePage() {
  const params = useParams();
  const userId = (params as any).userId;
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [userPosts, setUserPosts] = useState<UserPost[]>([]);
  const [connections, setConnections] = useState<UserConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();

  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
      fetchUserStats();
      fetchUserPosts();
      fetchUserConnections();
    }
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const response = await apiRequest(`/api/users/${userId}`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setProfile(data.user);
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '사용자 프로필을 불러오는데 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const fetchUserStats = async () => {
    try {
      const response = await apiRequest(`/api/users/${userId}/stats`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await apiRequest(`/api/users/${userId}/posts`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setUserPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Error fetching user posts:', error);
    }
  };

  const fetchUserConnections = async () => {
    try {
      const response = await apiRequest(`/api/users/${userId}/connections`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Error fetching user connections:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUser = async () => {
    if (!currentUser || !profile) return;

    try {
      const endpoint = profile.isFollowing 
        ? `/api/users/${userId}/unfollow`
        : `/api/users/${userId}/follow`;
      
      const response = await apiRequest(endpoint, 'POST');
      if (response.ok) {
        setProfile(prev => prev ? {
          ...prev,
          isFollowing: !prev.isFollowing,
          followersCount: prev.isFollowing 
            ? (prev.followersCount || 0) - 1 
            : (prev.followersCount || 0) + 1
        } : null);
        
        toast({
          title: '성공',
          description: profile.isFollowing ? '팔로우를 취소했습니다.' : '팔로우했습니다.',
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

  const handleSendMessage = async (messageContent: string) => {
    if (!currentUser || !profile) return;

    try {
      const response = await apiRequest('/api/messages', 'POST', {
        receiverId: profile.id,
        content: messageContent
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

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">로딩 중...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">사용자를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* 프로필 헤더 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* 프로필 이미지 */}
            <div className="flex-shrink-0">
              {profile.profileImageUrl ? (
                <img
                  src={profile.profileImageUrl}
                  alt={profile.username}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-lg flex items-center justify-center">
                  <User className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* 프로필 정보 */}
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold">
                    {profile.firstName && profile.lastName 
                      ? `${profile.firstName} ${profile.lastName}`
                      : profile.username
                    }
                  </h1>
                  <Badge className={getUserTypeBadgeColor(profile.userType)}>
                    {getUserTypeLabel(profile.userType)}
                  </Badge>
                </div>
                
                {profile.currentPosition && (
                  <p className="text-lg text-muted-foreground flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    {profile.currentPosition}
                    {profile.company && ` at ${profile.company}`}
                  </p>
                )}
                
                {profile.major && (
                  <p className="text-muted-foreground flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    {profile.major}
                    {profile.graduationYear && ` (${profile.graduationYear}년 졸업)`}
                  </p>
                )}
              </div>

              {profile.bio && (
                <p className="text-muted-foreground">{profile.bio}</p>
              )}

              {/* 연락처 정보 */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {profile.email && (
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.address && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{profile.address}</span>
                  </div>
                )}
              </div>

              {/* 통계 */}
              {stats && (
                <div className="flex gap-6 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.postsCount}</div>
                    <div className="text-sm text-muted-foreground">게시글</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.connectionsCount}</div>
                    <div className="text-sm text-muted-foreground">연결</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.profileViews}</div>
                    <div className="text-sm text-muted-foreground">조회수</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.achievementsCount}</div>
                    <div className="text-sm text-muted-foreground">성과</div>
                  </div>
                </div>
              )}
            </div>

            {/* 액션 버튼 */}
            <div className="flex flex-col gap-2">
              {isOwnProfile ? (
                <Button 
                  onClick={() => setIsEditDialogOpen(true)}
                  data-testid="button-edit-profile"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  프로필 편집
                </Button>
              ) : (
                <>
                  <Button 
                    onClick={handleFollowUser}
                    variant={profile.isFollowing ? "outline" : "default"}
                    data-testid="button-follow"
                  >
                    {profile.isFollowing ? (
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
                    onClick={() => setIsMessageDialogOpen(true)}
                    data-testid="button-message"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    메시지
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 프로필 탭 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <User className="w-4 h-4 mr-2" />
            개요
          </TabsTrigger>
          <TabsTrigger value="posts" data-testid="tab-posts">
            <BookOpen className="w-4 h-4 mr-2" />
            게시글
          </TabsTrigger>
          <TabsTrigger value="connections" data-testid="tab-connections">
            <Users className="w-4 h-4 mr-2" />
            연결
          </TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">
            <Award className="w-4 h-4 mr-2" />
            성과
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <OverviewTab profile={profile} />
        </TabsContent>

        <TabsContent value="posts" className="space-y-6">
          <PostsTab posts={userPosts} />
        </TabsContent>

        <TabsContent value="connections" className="space-y-6">
          <ConnectionsTab connections={connections} />
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <AchievementsTab profile={profile} />
        </TabsContent>
      </Tabs>

      {/* 프로필 편집 다이얼로그 */}
      <ProfileEditDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        profile={profile}
        onSave={fetchUserProfile}
      />

      {/* 메시지 보내기 다이얼로그 */}
      <MessageDialog
        isOpen={isMessageDialogOpen}
        onOpenChange={setIsMessageDialogOpen}
        recipientName={profile.firstName && profile.lastName 
          ? `${profile.firstName} ${profile.lastName}`
          : profile.username
        }
        onSend={handleSendMessage}
      />
    </div>
  );
}

// 개요 탭
function OverviewTab({ profile }: { profile: UserProfile }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* 기본 정보 */}
      <Card>
        <CardHeader>
          <CardTitle>기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">사용자명:</span>
            <span>{profile.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">유형:</span>
            <span>{getUserTypeLabel(profile.userType)}</span>
          </div>
          {profile.graduationYear && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">졸업년도:</span>
              <span>{profile.graduationYear}년</span>
            </div>
          )}
          {profile.major && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">전공:</span>
              <span>{profile.major}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">가입일:</span>
            <span>{new Date(profile.createdAt).toLocaleDateString('ko-KR')}</span>
          </div>
        </CardContent>
      </Card>

      {/* 스킬 */}
      {profile.skills && profile.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>보유 스킬</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, index) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 게시글 탭
function PostsTab({ posts }: { posts: UserPost[] }) {
  return (
    <div className="space-y-4">
      {posts.length > 0 ? (
        posts.map((post) => (
          <Card key={post.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold">{post.title}</h3>
                <Badge variant="outline">{post.category}</Badge>
              </div>
              <p className="text-muted-foreground mb-4 line-clamp-2">{post.content}</p>
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    <span>{post.viewCount}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(post.createdAt).toLocaleDateString('ko-KR')}</span>
                  </div>
                </div>
                <Badge className={post.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                  {post.isPublished ? '게시됨' : '임시저장'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            작성한 게시글이 없습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 연결 탭
function ConnectionsTab({ connections }: { connections: UserConnection[] }) {
  return (
    <div className="space-y-4">
      {connections.length > 0 ? (
        connections.map((connection) => {
          const otherUser = connection.follower.id !== connection.following.id 
            ? connection.following 
            : connection.follower;
          
          return (
            <Card key={connection.id}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {otherUser.firstName && otherUser.lastName 
                        ? `${otherUser.firstName} ${otherUser.lastName}`
                        : otherUser.username
                      }
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {getUserTypeLabel(otherUser.userType)}
                    </p>
                  </div>
                  <Badge className={connection.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {connection.status === 'accepted' ? '연결됨' : '대기중'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            연결된 사용자가 없습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 성과 탭
function AchievementsTab({ profile }: { profile: UserProfile }) {
  return (
    <div className="space-y-4">
      {profile.achievements && profile.achievements.length > 0 ? (
        profile.achievements.map((achievement, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Award className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold">{achievement}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            등록된 성과가 없습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// 프로필 편집 다이얼로그
interface ProfileEditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  profile: UserProfile;
  onSave: () => void;
}

function ProfileEditDialog({ isOpen, onOpenChange, profile, onSave }: ProfileEditDialogProps) {
  const [formData, setFormData] = useState(profile);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiRequest(`/api/users/${profile.id}`, 'PUT', formData);
      if (response.ok) {
        toast({
          title: '성공',
          description: '프로필이 업데이트되었습니다.',
        });
        onSave();
        onOpenChange(false);
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '프로필 업데이트에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" aria-describedby="profile-edit-description">
        <DialogHeader>
          <DialogTitle>프로필 편집</DialogTitle>
          <DialogDescription id="profile-edit-description">
            개인 정보를 수정할 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">이름</Label>
              <Input
                id="firstName"
                value={formData.firstName || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                data-testid="input-first-name"
              />
            </div>
            <div>
              <Label htmlFor="lastName">성</Label>
              <Input
                id="lastName"
                value={formData.lastName || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                data-testid="input-last-name"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="bio">자기소개</Label>
            <Textarea
              id="bio"
              value={formData.bio || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              rows={3}
              data-testid="textarea-bio"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">전화번호</Label>
              <Input
                id="phone"
                value={formData.phone || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                data-testid="input-phone"
              />
            </div>
            <div>
              <Label htmlFor="address">주소</Label>
              <Input
                id="address"
                value={formData.address || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                data-testid="input-address"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="currentPosition">현재 직책</Label>
              <Input
                id="currentPosition"
                value={formData.currentPosition || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, currentPosition: e.target.value }))}
                data-testid="input-current-position"
              />
            </div>
            <div>
              <Label htmlFor="company">회사</Label>
              <Input
                id="company"
                value={formData.company || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                data-testid="input-company"
              />
            </div>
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
            <Button type="submit" data-testid="button-save">
              저장
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// 메시지 다이얼로그
interface MessageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  recipientName: string;
  onSend: (message: string) => void;
}

function MessageDialog({ isOpen, onOpenChange, recipientName, onSend }: MessageDialogProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="message-dialog-description">
        <DialogHeader>
          <DialogTitle>{recipientName}에게 메시지 보내기</DialogTitle>
          <DialogDescription id="message-dialog-description">
            개인 메시지를 작성하여 보낼 수 있습니다.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="message">메시지</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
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