import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, Edit, Trash2, Plus, Users, GraduationCap, Building, User, Crown } from 'lucide-react';

interface User {
  id: string;
  username: string;
  email?: string;
  name?: string;
  userType: 'student' | 'graduate' | 'teacher' | 'company' | 'admin';
  profile?: any;
  createdAt: string;
  lastActive?: string;
  status?: 'active' | 'inactive' | 'suspended';
}

interface UserManagementProps {
  userType: 'student' | 'graduate' | 'teacher' | 'company' | 'admin';
}

export function UserManagementPage({ userType }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const userTypeConfig = {
    student: { icon: User, label: '재학생', color: 'blue' },
    graduate: { icon: GraduationCap, label: '졸업생', color: 'green' },
    teacher: { icon: Users, label: '교사', color: 'purple' },
    company: { icon: Building, label: '기업', color: 'orange' },
    admin: { icon: Crown, label: '관리자', color: 'red' }
  };

  const config = userTypeConfig[userType];
  const IconComponent = config.icon;

  useEffect(() => {
    fetchUsers();
  }, [userType]);

  useEffect(() => {
    filterUsers();
  }, [users, searchTerm, statusFilter]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest(`/api/admin/users/type/${userType}`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '사용자 데이터를 불러오는데 실패했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    setFilteredUsers(filtered);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('정말로 이 사용자를 삭제하시겠습니까?')) return;

    try {
      const response = await apiRequest(`/api/admin/users/${userId}`, 'DELETE');
      if (response.ok) {
        toast({
          title: '성공',
          description: '사용자가 삭제되었습니다.',
        });
        fetchUsers();
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '사용자 삭제에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveUser = async (userData: Partial<User>) => {
    try {
      const endpoint = selectedUser 
        ? `/api/admin/users/${selectedUser.id}`
        : '/api/admin/users';
      const method = selectedUser ? 'PUT' : 'POST';
      
      // 타입 안전성을 위해 status 타입 확인
      const sanitizedData = {
        ...userData,
        status: userData.status as 'active' | 'inactive' | 'suspended' | undefined
      };
      
      const response = await apiRequest(endpoint, method, sanitizedData);
      if (response.ok) {
        toast({
          title: '성공',
          description: selectedUser ? '사용자가 수정되었습니다.' : '사용자가 생성되었습니다.',
        });
        setIsEditDialogOpen(false);
        setIsCreateDialogOpen(false);
        setSelectedUser(null);
        fetchUsers();
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '사용자 저장에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">활성</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">비활성</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800">정지</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">정상</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <IconComponent className={`h-6 w-6 text-${config.color}-600`} />
          <h2 className="text-2xl font-bold">{config.label} 관리</h2>
          <Badge variant="outline">{filteredUsers.length}명</Badge>
        </div>
        <Button 
          onClick={() => setIsCreateDialogOpen(true)}
          data-testid={`button-create-${userType}`}
        >
          <Plus className="mr-2 h-4 w-4" />
          새 {config.label} 추가
        </Button>
      </div>

      {/* 검색 및 필터 */}
      <Card>
        <CardHeader>
          <CardTitle>검색 및 필터</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">이름, 이메일, 아이디로 검색</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="검색어를 입력하세요..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid={`input-search-${userType}`}
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Label htmlFor="status">상태 필터</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger data-testid={`select-status-filter-${userType}`}>
                  <SelectValue placeholder="상태 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="active">활성</SelectItem>
                  <SelectItem value="inactive">비활성</SelectItem>
                  <SelectItem value="suspended">정지</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 사용자 목록 */}
      <Card>
        <CardHeader>
          <CardTitle>{config.label} 목록</CardTitle>
          <CardDescription>
            {filteredUsers.length}명의 {config.label}이 검색되었습니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">로딩 중...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>이름</TableHead>
                  <TableHead>아이디/이메일</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>가입일</TableHead>
                  <TableHead>최근 활동</TableHead>
                  <TableHead className="text-right">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.name || user.username}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-mono text-sm">{user.username}</div>
                        {user.email && (
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(user.status)}
                    </TableCell>
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString('ko-KR')}
                    </TableCell>
                    <TableCell>
                      {user.lastActive 
                        ? new Date(user.lastActive).toLocaleDateString('ko-KR')
                        : '-'
                      }
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditUser(user)}
                          data-testid={`button-edit-user-${user.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteUser(user.id)}
                          data-testid={`button-delete-user-${user.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 편집 다이얼로그 */}
      <UserEditDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        user={selectedUser}
        userType={userType}
        onSave={handleSaveUser}
      />

      {/* 생성 다이얼로그 */}
      <UserEditDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        user={null}
        userType={userType}
        onSave={handleSaveUser}
      />
    </div>
  );
}

// 사용자 편집/생성 다이얼로그
interface UserEditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  userType: string;
  onSave: (userData: Partial<User>) => void;
}

function UserEditDialog({ isOpen, onOpenChange, user, userType, onSave }: UserEditDialogProps) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    name: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        name: user.name || '',
        status: user.status || 'active',
        notes: ''
      });
    } else {
      setFormData({
        username: '',
        email: '',
        name: '',
        status: 'active',
        notes: ''
      });
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      userType: userType as 'student' | 'graduate' | 'teacher' | 'company' | 'admin',
      status: formData.status as 'active' | 'inactive' | 'suspended'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" aria-describedby="user-edit-description">
        <DialogHeader>
          <DialogTitle>
            {user ? '사용자 편집' : '새 사용자 생성'}
          </DialogTitle>
          <DialogDescription id="user-edit-description">
            {user ? '사용자 정보를 수정할 수 있습니다.' : '새로운 사용자를 생성할 수 있습니다.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="username">아이디</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              required
              data-testid="input-username"
            />
          </div>
          
          <div>
            <Label htmlFor="email">이메일</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              data-testid="input-email"
            />
          </div>
          
          <div>
            <Label htmlFor="name">이름</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              data-testid="input-name"
            />
          </div>
          
          <div>
            <Label htmlFor="status">상태</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
            >
              <SelectTrigger data-testid="select-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">활성</SelectItem>
                <SelectItem value="inactive">비활성</SelectItem>
                <SelectItem value="suspended">정지</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="notes">메모</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="관리자 메모를 입력하세요..."
              data-testid="textarea-notes"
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
            <Button type="submit" data-testid="button-save">
              {user ? '수정' : '생성'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// 메인 컴포넌트 - 모든 사용자 타입을 탭으로 관리
export function AllUserManagementPages() {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Users className="h-6 w-6" />
        <h1 className="text-3xl font-bold">사용자 관리</h1>
      </div>
      
      <Tabs defaultValue="student" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="student" data-testid="tab-student">재학생</TabsTrigger>
          <TabsTrigger value="graduate" data-testid="tab-graduate">졸업생</TabsTrigger>
          <TabsTrigger value="teacher" data-testid="tab-teacher">교사</TabsTrigger>
          <TabsTrigger value="company" data-testid="tab-company">기업</TabsTrigger>
          <TabsTrigger value="admin" data-testid="tab-admin">관리자</TabsTrigger>
        </TabsList>
        
        <TabsContent value="student">
          <UserManagementPage userType="student" />
        </TabsContent>
        
        <TabsContent value="graduate">
          <UserManagementPage userType="graduate" />
        </TabsContent>
        
        <TabsContent value="teacher">
          <UserManagementPage userType="teacher" />
        </TabsContent>
        
        <TabsContent value="company">
          <UserManagementPage userType="company" />
        </TabsContent>
        
        <TabsContent value="admin">
          <UserManagementPage userType="admin" />
        </TabsContent>
      </Tabs>
    </div>
  );
}