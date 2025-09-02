import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, Edit, Trash2, Send, Copy, Eye, 
  Bell, Users, Briefcase, BookOpen, 
  Clock, Target, Settings 
} from 'lucide-react';
import Navigation from '@/components/navigation';

const templateSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요'),
  content: z.string().min(1, '내용을 입력해주세요'),
  type: z.enum(['morning_recommendation', 'evening_summary', 'urgent_job_alert', 'education_update', 'custom']),
  targetUserTypes: z.array(z.enum(['student', 'graduate', 'teacher', 'company'])).min(1, '대상을 선택해주세요'),
  isActive: z.boolean().default(true),
});

type TemplateFormData = z.infer<typeof templateSchema>;

interface NotificationTemplate {
  id: string;
  title: string;
  content: string;
  type: string;
  targetUserTypes: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
}

export default function NotificationTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      title: '',
      content: '',
      type: 'custom',
      targetUserTypes: [],
      isActive: true,
    },
  });

  // 알림 템플릿 목록 조회
  const { data: templates, isLoading } = useQuery({
    queryKey: ['/api/admin/notification-templates'],
    retry: false,
  });

  // 템플릿 생성
  const createTemplateMutation = useMutation({
    mutationFn: (data: TemplateFormData) => apiRequest('/api/admin/notification-templates', 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-templates'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({ title: '성공', description: '알림 템플릿이 생성되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '생성 실패', 
        description: error.message || '템플릿 생성 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  // 템플릿 수정
  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TemplateFormData }) => 
      apiRequest(`/api/admin/notification-templates/${id}`, 'PUT', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-templates'] });
      setIsEditDialogOpen(false);
      setSelectedTemplate(null);
      form.reset();
      toast({ title: '성공', description: '알림 템플릿이 수정되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '수정 실패', 
        description: error.message || '템플릿 수정 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  // 템플릿 삭제
  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/notification-templates/${id}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-templates'] });
      toast({ title: '성공', description: '알림 템플릿이 삭제되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '삭제 실패', 
        description: error.message || '템플릿 삭제 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  // 템플릿으로 알림 발송
  const sendNotificationMutation = useMutation({
    mutationFn: (templateId: string) => apiRequest(`/api/admin/send-notification/${templateId}`, 'POST'),
    onSuccess: () => {
      toast({ title: '성공', description: '알림이 발송되었습니다.' });
    },
    onError: (error: any) => {
      toast({ 
        title: '발송 실패', 
        description: error.message || '알림 발송 중 오류가 발생했습니다.',
        variant: 'destructive' 
      });
    },
  });

  const handleCreate = (data: TemplateFormData) => {
    createTemplateMutation.mutate(data);
  };

  const handleEdit = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    form.reset({
      title: template.title,
      content: template.content,
      type: template.type as any,
      targetUserTypes: template.targetUserTypes as any,
      isActive: template.isActive,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = (data: TemplateFormData) => {
    if (selectedTemplate) {
      updateTemplateMutation.mutate({ id: selectedTemplate.id, data });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('정말로 이 템플릿을 삭제하시겠습니까?')) {
      deleteTemplateMutation.mutate(id);
    }
  };

  const handleSendNotification = (templateId: string) => {
    if (confirm('이 템플릿으로 알림을 발송하시겠습니까?')) {
      sendNotificationMutation.mutate(templateId);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'morning_recommendation': return <Bell className="h-4 w-4" />;
      case 'evening_summary': return <Clock className="h-4 w-4" />;
      case 'urgent_job_alert': return <Briefcase className="h-4 w-4" />;
      case 'education_update': return <BookOpen className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'morning_recommendation': return '오전 추천';
      case 'evening_summary': return '오후 요약';
      case 'urgent_job_alert': return '긴급 채용';
      case 'education_update': return '교육 프로그램';
      default: return '사용자 정의';
    }
  };

  const getUserTypeNames = (userTypes: string[]) => {
    const names = userTypes.map(type => {
      switch (type) {
        case 'student': return '재학생';
        case 'graduate': return '졸업생';
        case 'teacher': return '교사';
        case 'company': return '기업';
        default: return type;
      }
    });
    return names.join(', ');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">알림 템플릿 관리</h1>
              <p className="text-gray-600 mt-1">AI 맞춤 알림 발송을 위한 템플릿을 관리합니다</p>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  템플릿 생성
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>새 알림 템플릿 생성</DialogTitle>
                  <DialogDescription>
                    AI 알림 발송에 사용할 새로운 템플릿을 생성합니다.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>제목</FormLabel>
                          <FormControl>
                            <Input placeholder="알림 제목을 입력하세요" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>알림 유형</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="알림 유형을 선택하세요" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="morning_recommendation">오전 추천 알림</SelectItem>
                              <SelectItem value="evening_summary">오후 요약 알림</SelectItem>
                              <SelectItem value="urgent_job_alert">긴급 채용 알림</SelectItem>
                              <SelectItem value="education_update">교육 프로그램 알림</SelectItem>
                              <SelectItem value="custom">사용자 정의</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="targetUserTypes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>대상 사용자</FormLabel>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { value: 'student', label: '재학생' },
                              { value: 'graduate', label: '졸업생' },
                              { value: 'teacher', label: '교사' },
                              { value: 'company', label: '기업' },
                            ].map((option) => (
                              <label key={option.value} className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  checked={field.value.includes(option.value)}
                                  onChange={(e) => {
                                    const updatedValue = e.target.checked
                                      ? [...field.value, option.value]
                                      : field.value.filter((val) => val !== option.value);
                                    field.onChange(updatedValue);
                                  }}
                                />
                                <span>{option.label}</span>
                              </label>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>내용</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="알림 내용을 입력하세요" 
                              className="min-h-[120px]"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        취소
                      </Button>
                      <Button type="submit" disabled={createTemplateMutation.isPending}>
                        {createTemplateMutation.isPending ? '생성 중...' : '생성'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">전체 템플릿</p>
                  <p className="text-2xl font-bold text-gray-900">{templates?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">활성 템플릿</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {templates?.filter((t: any) => t.isActive).length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Send className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">총 발송 횟수</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {templates?.reduce((sum: number, t: any) => sum + (t.usageCount || 0), 0) || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">이번 주 발송</p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 템플릿 목록 */}
        <Card>
          <CardHeader>
            <CardTitle>알림 템플릿 목록</CardTitle>
            <CardDescription>
              생성된 알림 템플릿을 관리하고 발송할 수 있습니다.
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
                    <TableHead>유형</TableHead>
                    <TableHead>대상</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>발송 횟수</TableHead>
                    <TableHead>수정일</TableHead>
                    <TableHead>작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates?.map((template: NotificationTemplate) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center space-x-2">
                          {getTypeIcon(template.type)}
                          <span>{template.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getTypeName(template.type)}</Badge>
                      </TableCell>
                      <TableCell>{getUserTypeNames(template.targetUserTypes)}</TableCell>
                      <TableCell>
                        <Badge variant={template.isActive ? "default" : "secondary"}>
                          {template.isActive ? '활성' : '비활성'}
                        </Badge>
                      </TableCell>
                      <TableCell>{template.usageCount || 0}회</TableCell>
                      <TableCell>
                        {new Date(template.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTemplate(template);
                              setIsPreviewDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(template)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSendNotification(template.id)}
                            disabled={!template.isActive || sendNotificationMutation.isPending}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(template.id)}
                            disabled={deleteTemplateMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!templates || templates.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        생성된 알림 템플릿이 없습니다.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* 수정 다이얼로그 */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>알림 템플릿 수정</DialogTitle>
              <DialogDescription>
                선택한 템플릿의 내용을 수정합니다.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4">
                {/* 수정 폼 내용은 생성 폼과 동일 */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>제목</FormLabel>
                      <FormControl>
                        <Input placeholder="알림 제목을 입력하세요" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>알림 유형</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="알림 유형을 선택하세요" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="morning_recommendation">오전 추천 알림</SelectItem>
                          <SelectItem value="evening_summary">오후 요약 알림</SelectItem>
                          <SelectItem value="urgent_job_alert">긴급 채용 알림</SelectItem>
                          <SelectItem value="education_update">교육 프로그램 알림</SelectItem>
                          <SelectItem value="custom">사용자 정의</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetUserTypes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>대상 사용자</FormLabel>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: 'student', label: '재학생' },
                          { value: 'graduate', label: '졸업생' },
                          { value: 'teacher', label: '교사' },
                          { value: 'company', label: '기업' },
                        ].map((option) => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={field.value.includes(option.value)}
                              onChange={(e) => {
                                const updatedValue = e.target.checked
                                  ? [...field.value, option.value]
                                  : field.value.filter((val) => val !== option.value);
                                field.onChange(updatedValue);
                              }}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>내용</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="알림 내용을 입력하세요" 
                          className="min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    취소
                  </Button>
                  <Button type="submit" disabled={updateTemplateMutation.isPending}>
                    {updateTemplateMutation.isPending ? '수정 중...' : '수정'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* 미리보기 다이얼로그 */}
        <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>알림 미리보기</DialogTitle>
              <DialogDescription>
                실제 발송될 알림의 내용을 확인합니다.
              </DialogDescription>
            </DialogHeader>
            {selectedTemplate && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getTypeIcon(selectedTemplate.type)}
                    <Badge variant="outline">{getTypeName(selectedTemplate.type)}</Badge>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{selectedTemplate.title}</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedTemplate.content}</p>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-500">
                      대상: {getUserTypeNames(selectedTemplate.targetUserTypes)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsPreviewDialogOpen(false)}>
                    닫기
                  </Button>
                  <Button 
                    onClick={() => {
                      setIsPreviewDialogOpen(false);
                      handleSendNotification(selectedTemplate.id);
                    }}
                    disabled={!selectedTemplate.isActive || sendNotificationMutation.isPending}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    발송하기
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}