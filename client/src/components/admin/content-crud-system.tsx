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
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, Edit, Trash2, Plus, FileText, Briefcase, Award, Calendar, Eye, Clock } from 'lucide-react';

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  authorId: string;
  isPublished: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface JobPosting {
  id: string;
  title: string;
  companyName: string;
  location: string;
  employmentType: string;
  description: string;
  requirements: string;
  salary?: string;
  isActive: boolean;
  applicationDeadline?: string;
  createdAt: string;
}

interface SuccessStory {
  id: string;
  title: string;
  content: string;
  authorId: string;
  companyName?: string;
  jobTitle?: string;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
}

type ContentType = 'posts' | 'jobs' | 'stories';

interface ContentData {
  posts: Post[];
  jobs: JobPosting[];
  stories: SuccessStory[];
}

export function ContentCrudSystem() {
  const [activeContentType, setActiveContentType] = useState<ContentType>('posts');
  const [contentData, setContentData] = useState<ContentData>({
    posts: [],
    jobs: [],
    stories: []
  });
  const [filteredContent, setFilteredContent] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const contentTypeConfig = {
    posts: { 
      icon: FileText, 
      label: '게시글', 
      apiPath: 'posts',
      fields: ['title', 'content', 'category', 'isPublished']
    },
    jobs: { 
      icon: Briefcase, 
      label: '채용공고',
      apiPath: 'job-postings',
      fields: ['title', 'companyName', 'location', 'employmentType', 'description', 'requirements', 'salary', 'isActive']
    },
    stories: { 
      icon: Award, 
      label: '성공사례',
      apiPath: 'success-stories',
      fields: ['title', 'content', 'companyName', 'jobTitle', 'isFeatured']
    }
  };

  useEffect(() => {
    fetchContent();
  }, [activeContentType]);

  useEffect(() => {
    filterContent();
  }, [contentData, searchTerm, statusFilter, activeContentType]);

  const fetchContent = async () => {
    setIsLoading(true);
    try {
      const config = contentTypeConfig[activeContentType];
      const response = await apiRequest(`/api/admin/${config.apiPath}`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setContentData(prev => ({
          ...prev,
          [activeContentType]: data[config.apiPath] || []
        }));
      }
    } catch (error) {
      // API가 구현되지 않은 경우 빈 배열로 처리 (관리자 환경에서는 정상적)
      setContentData(prev => ({
        ...prev,
        [activeContentType]: []
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const filterContent = () => {
    const currentContent = contentData[activeContentType] || [];
    let filtered = [...currentContent];

    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item as any).content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item as any).description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item as any).companyName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      if (activeContentType === 'posts') {
        filtered = filtered.filter(item => 
          statusFilter === 'published' ? (item as any).isPublished : !(item as any).isPublished
        );
      } else if (activeContentType === 'jobs') {
        filtered = filtered.filter(item => 
          statusFilter === 'active' ? (item as any).isActive : !(item as any).isActive
        );
      } else if (activeContentType === 'stories') {
        filtered = filtered.filter(item => 
          statusFilter === 'featured' ? (item as any).isFeatured : !(item as any).isFeatured
        );
      }
    }

    setFilteredContent(filtered);
  };

  const handleEditItem = (item: any) => {
    setSelectedItem(item);
    setIsEditDialogOpen(true);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('정말로 이 항목을 삭제하시겠습니까?')) return;

    try {
      const config = contentTypeConfig[activeContentType];
      const response = await apiRequest(`/api/admin/${config.apiPath}/${itemId}`, 'DELETE');
      if (response.ok) {
        toast({
          title: '성공',
          description: '항목이 삭제되었습니다.',
        });
        fetchContent();
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '항목 삭제에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveItem = async (itemData: any) => {
    try {
      const config = contentTypeConfig[activeContentType];
      const endpoint = selectedItem 
        ? `/api/admin/${config.apiPath}/${selectedItem.id}`
        : `/api/admin/${config.apiPath}`;
      const method = selectedItem ? 'PUT' : 'POST';
      
      const response = await apiRequest(endpoint, method, itemData);
      if (response.ok) {
        toast({
          title: '성공',
          description: selectedItem ? '항목이 수정되었습니다.' : '항목이 생성되었습니다.',
        });
        setIsEditDialogOpen(false);
        setIsCreateDialogOpen(false);
        setSelectedItem(null);
        fetchContent();
      }
    } catch (error) {
      toast({
        title: '오류',
        description: '항목 저장에 실패했습니다.',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (item: any) => {
    if (activeContentType === 'posts') {
      return item.isPublished 
        ? <Badge className="bg-green-100 text-green-800">게시됨</Badge>
        : <Badge className="bg-gray-100 text-gray-800">임시저장</Badge>;
    } else if (activeContentType === 'jobs') {
      return item.isActive
        ? <Badge className="bg-blue-100 text-blue-800">모집중</Badge>
        : <Badge className="bg-red-100 text-red-800">마감</Badge>;
    } else if (activeContentType === 'stories') {
      return item.isFeatured
        ? <Badge className="bg-yellow-100 text-yellow-800">추천</Badge>
        : <Badge className="bg-gray-100 text-gray-800">일반</Badge>;
    }
    return null;
  };

  const config = contentTypeConfig[activeContentType];
  const IconComponent = config.icon;

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold">콘텐츠 관리</h2>
          <Badge variant="outline">{filteredContent.length}개</Badge>
        </div>
      </div>

      {/* 콘텐츠 타입 탭 */}
      <Tabs value={activeContentType} onValueChange={(value) => setActiveContentType(value as ContentType)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts" data-testid="tab-posts">
            <FileText className="mr-2 h-4 w-4" />
            게시글
          </TabsTrigger>
          <TabsTrigger value="jobs" data-testid="tab-jobs">
            <Briefcase className="mr-2 h-4 w-4" />
            채용공고
          </TabsTrigger>
          <TabsTrigger value="stories" data-testid="tab-stories">
            <Award className="mr-2 h-4 w-4" />
            성공사례
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeContentType} className="space-y-4">
          {/* 검색 및 필터 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <IconComponent className="h-5 w-5" />
                  <span>{config.label} 검색 및 필터</span>
                </div>
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)}
                  data-testid={`button-create-${activeContentType}`}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  새 {config.label} 추가
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Label htmlFor="search">제목, 내용으로 검색</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="검색어를 입력하세요..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid={`input-search-${activeContentType}`}
                    />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <Label htmlFor="status">상태 필터</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger data-testid={`select-status-filter-${activeContentType}`}>
                      <SelectValue placeholder="상태 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">전체</SelectItem>
                      {activeContentType === 'posts' && (
                        <>
                          <SelectItem value="published">게시됨</SelectItem>
                          <SelectItem value="draft">임시저장</SelectItem>
                        </>
                      )}
                      {activeContentType === 'jobs' && (
                        <>
                          <SelectItem value="active">모집중</SelectItem>
                          <SelectItem value="inactive">마감</SelectItem>
                        </>
                      )}
                      {activeContentType === 'stories' && (
                        <>
                          <SelectItem value="featured">추천</SelectItem>
                          <SelectItem value="normal">일반</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 콘텐츠 목록 */}
          <Card>
            <CardHeader>
              <CardTitle>{config.label} 목록</CardTitle>
              <CardDescription>
                {filteredContent.length}개의 {config.label}이 검색되었습니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">로딩 중...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>제목</TableHead>
                      {activeContentType === 'jobs' && <TableHead>회사명</TableHead>}
                      {activeContentType === 'stories' && <TableHead>회사/직무</TableHead>}
                      <TableHead>상태</TableHead>
                      <TableHead>조회수</TableHead>
                      <TableHead>생성일</TableHead>
                      <TableHead className="text-right">작업</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContent.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div className="font-semibold">{item.title}</div>
                            <div className="text-sm text-muted-foreground line-clamp-1">
                              {item.content || item.description}
                            </div>
                          </div>
                        </TableCell>
                        {activeContentType === 'jobs' && (
                          <TableCell>{item.companyName}</TableCell>
                        )}
                        {activeContentType === 'stories' && (
                          <TableCell>
                            <div>
                              {item.companyName && <div className="text-sm">{item.companyName}</div>}
                              {item.jobTitle && <div className="text-xs text-muted-foreground">{item.jobTitle}</div>}
                            </div>
                          </TableCell>
                        )}
                        <TableCell>
                          {getStatusBadge(item)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Eye className="h-3 w-3" />
                            <span>{item.viewCount || 0}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(item.createdAt).toLocaleDateString('ko-KR')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditItem(item)}
                              data-testid={`button-edit-${activeContentType}-${item.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteItem(item.id)}
                              data-testid={`button-delete-${activeContentType}-${item.id}`}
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
        </TabsContent>
      </Tabs>

      {/* 편집 다이얼로그 */}
      <ContentEditDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        item={selectedItem}
        contentType={activeContentType}
        onSave={handleSaveItem}
      />

      {/* 생성 다이얼로그 */}
      <ContentEditDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        item={null}
        contentType={activeContentType}
        onSave={handleSaveItem}
      />
    </div>
  );
}

// 콘텐츠 편집/생성 다이얼로그
interface ContentEditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: any | null;
  contentType: ContentType;
  onSave: (itemData: any) => void;
}

function ContentEditDialog({ isOpen, onOpenChange, item, contentType, onSave }: ContentEditDialogProps) {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      // 새 항목 생성시 기본값 설정
      if (contentType === 'posts') {
        setFormData({
          title: '',
          content: '',
          category: '',
          isPublished: false
        });
      } else if (contentType === 'jobs') {
        setFormData({
          title: '',
          companyName: '',
          location: '',
          employmentType: 'full-time',
          description: '',
          requirements: '',
          salary: '',
          isActive: true
        });
      } else if (contentType === 'stories') {
        setFormData({
          title: '',
          content: '',
          companyName: '',
          jobTitle: '',
          isFeatured: false
        });
      }
    }
  }, [item, contentType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" aria-describedby="content-edit-description">
        <DialogHeader>
          <DialogTitle>
            {item ? '콘텐츠 편집' : '새 콘텐츠 생성'}
          </DialogTitle>
          <DialogDescription id="content-edit-description">
            {item ? '콘텐츠 정보를 수정할 수 있습니다.' : '새로운 콘텐츠를 생성할 수 있습니다.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              value={formData.title || ''}
              onChange={(e) => updateFormData('title', e.target.value)}
              required
              data-testid="input-title"
            />
          </div>

          {(contentType === 'posts' || contentType === 'stories') && (
            <div>
              <Label htmlFor="content">내용</Label>
              <Textarea
                id="content"
                value={formData.content || ''}
                onChange={(e) => updateFormData('content', e.target.value)}
                rows={6}
                required
                data-testid="textarea-content"
              />
            </div>
          )}

          {contentType === 'jobs' && (
            <>
              <div>
                <Label htmlFor="companyName">회사명</Label>
                <Input
                  id="companyName"
                  value={formData.companyName || ''}
                  onChange={(e) => updateFormData('companyName', e.target.value)}
                  required
                  data-testid="input-company-name"
                />
              </div>
              <div>
                <Label htmlFor="description">채용 설명</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => updateFormData('description', e.target.value)}
                  rows={4}
                  required
                  data-testid="textarea-description"
                />
              </div>
            </>
          )}

          {contentType === 'stories' && (
            <>
              <div>
                <Label htmlFor="companyName">회사명</Label>
                <Input
                  id="companyName"
                  value={formData.companyName || ''}
                  onChange={(e) => updateFormData('companyName', e.target.value)}
                  data-testid="input-company-name"
                />
              </div>
              <div>
                <Label htmlFor="jobTitle">직무</Label>
                <Input
                  id="jobTitle"
                  value={formData.jobTitle || ''}
                  onChange={(e) => updateFormData('jobTitle', e.target.value)}
                  data-testid="input-job-title"
                />
              </div>
            </>
          )}

          {/* 상태 토글 */}
          {contentType === 'posts' && (
            <div className="flex items-center space-x-2">
              <Switch
                id="isPublished"
                checked={formData.isPublished || false}
                onCheckedChange={(checked) => updateFormData('isPublished', checked)}
                data-testid="switch-published"
              />
              <Label htmlFor="isPublished">게시하기</Label>
            </div>
          )}

          {contentType === 'jobs' && (
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive !== false}
                onCheckedChange={(checked) => updateFormData('isActive', checked)}
                data-testid="switch-active"
              />
              <Label htmlFor="isActive">모집 활성화</Label>
            </div>
          )}

          {contentType === 'stories' && (
            <div className="flex items-center space-x-2">
              <Switch
                id="isFeatured"
                checked={formData.isFeatured || false}
                onCheckedChange={(checked) => updateFormData('isFeatured', checked)}
                data-testid="switch-featured"
              />
              <Label htmlFor="isFeatured">추천 스토리</Label>
            </div>
          )}
          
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
              {item ? '수정' : '생성'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}