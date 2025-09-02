import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Award, 
  FileText, 
  Calendar, 
  User, 
  Shield,
  Eye,
  Edit,
  Trash,
  Download
} from 'lucide-react';

// 수료증 템플릿 폼 스키마
const templateSchema = z.object({
  name: z.string().min(1, '템플릿 이름을 입력해주세요'),
  description: z.string().optional(),
  type: z.enum(['course_completion', 'event_attendance', 'skill_certification', 'achievement', 'custom']),
  templateData: z.object({
    backgroundColor: z.string().default('#ffffff'),
    textColor: z.string().default('#000000'),
    fontSize: z.number().default(16),
    logoUrl: z.string().optional(),
    signatureUrl: z.string().optional(),
    layout: z.string().default('standard'),
  }),
});

// 수료증 발급 폼 스키마
const certificateSchema = z.object({
  templateId: z.string().min(1, '템플릿을 선택해주세요'),
  recipientId: z.string().min(1, '수령자를 선택해주세요'),
  recipientName: z.string().min(1, '수령자 이름을 입력해주세요'),
  recipientEmail: z.string().email('올바른 이메일 주소를 입력해주세요').optional(),
  type: z.enum(['course_completion', 'event_attendance', 'skill_certification', 'achievement', 'custom']),
  title: z.string().min(1, '수료증 제목을 입력해주세요'),
  description: z.string().optional(),
  expirationDate: z.string().optional(),
  certificateData: z.object({
    courseName: z.string().optional(),
    instructor: z.string().optional(),
    completionDate: z.string().optional(),
    grade: z.string().optional(),
    additionalInfo: z.record(z.any()).optional(),
  }),
});

type TemplateFormData = z.infer<typeof templateSchema>;
type CertificateFormData = z.infer<typeof certificateSchema>;

export default function AdminCertificates() {
  const [activeTab, setActiveTab] = useState('templates');
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isCertificateDialogOpen, setIsCertificateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const { toast } = useToast();

  // 수료증 템플릿 조회
  const { data: templates = [], isLoading: isLoadingTemplates } = useQuery({
    queryKey: ['/api/certificate-templates'],
  });

  // 발급된 수료증 조회
  const { data: certificates = [], isLoading: isLoadingCertificates } = useQuery({
    queryKey: ['/api/certificates'],
  });

  // 사용자 목록 조회 (수료증 발급용)
  const { data: users = [] } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  // 템플릿 생성/수정 폼
  const templateForm = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: '',
      description: '',
      type: 'course_completion',
      templateData: {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontSize: 16,
        layout: 'standard',
      },
    },
  });

  // 수료증 발급 폼
  const certificateForm = useForm<CertificateFormData>({
    resolver: zodResolver(certificateSchema),
    defaultValues: {
      templateId: '',
      recipientId: '',
      recipientName: '',
      recipientEmail: '',
      type: 'course_completion',
      title: '',
      description: '',
      certificateData: {},
    },
  });

  // 템플릿 생성/수정 뮤테이션
  const templateMutation = useMutation({
    mutationFn: async (data: TemplateFormData) => {
      const url = editingTemplate ? `/api/certificate-templates/${editingTemplate.id}` : '/api/certificate-templates';
      const method = editingTemplate ? 'PUT' : 'POST';
      
      return await apiRequest(url, {
        method,
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/certificate-templates'] });
      setIsTemplateDialogOpen(false);
      setEditingTemplate(null);
      templateForm.reset();
      toast({
        title: '성공',
        description: editingTemplate ? '템플릿이 수정되었습니다.' : '템플릿이 생성되었습니다.',
      });
    },
    onError: (error: any) => {
      toast({
        title: '오류',
        description: error.message || '템플릿 처리 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 수료증 발급 뮤테이션
  const certificateMutation = useMutation({
    mutationFn: async (data: CertificateFormData) => {
      return await apiRequest('/api/certificates', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/certificates'] });
      setIsCertificateDialogOpen(false);
      certificateForm.reset();
      toast({
        title: '성공',
        description: '수료증이 발급되었습니다.',
      });
    },
    onError: (error: any) => {
      toast({
        title: '오류',
        description: error.message || '수료증 발급 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 템플릿 삭제 뮤테이션
  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      return await apiRequest(`/api/certificate-templates/${templateId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/certificate-templates'] });
      toast({
        title: '성공',
        description: '템플릿이 삭제되었습니다.',
      });
    },
    onError: (error: any) => {
      toast({
        title: '오류',
        description: error.message || '템플릿 삭제 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    },
  });

  // 수료증 폐기 뮤테이션
  const revokeCertificateMutation = useMutation({
    mutationFn: async (certificateId: string) => {
      return await apiRequest(`/api/certificates/${certificateId}/revoke`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/certificates'] });
      toast({
        title: '성공',
        description: '수료증이 폐기되었습니다.',
      });
    },
    onError: (error: any) => {
      toast({
        title: '오류',
        description: error.message || '수료증 폐기 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    },
  });

  const handleTemplateSubmit = (data: TemplateFormData) => {
    templateMutation.mutate(data);
  };

  const handleCertificateSubmit = (data: CertificateFormData) => {
    certificateMutation.mutate(data);
  };

  const handleEditTemplate = (template: any) => {
    setEditingTemplate(template);
    templateForm.reset({
      name: template.name,
      description: template.description || '',
      type: template.type,
      templateData: template.templateData || {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontSize: 16,
        layout: 'standard',
      },
    });
    setIsTemplateDialogOpen(true);
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (confirm('정말로 이 템플릿을 삭제하시겠습니까?')) {
      deleteTemplateMutation.mutate(templateId);
    }
  };

  const handleRevokeCertificate = (certificateId: string) => {
    if (confirm('정말로 이 수료증을 폐기하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      revokeCertificateMutation.mutate(certificateId);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      course_completion: '과정 수료',
      event_attendance: '행사 참석',
      skill_certification: '기술 인증',
      achievement: '성과 인정',
      custom: '사용자 정의',
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      issued: 'default',
      revoked: 'destructive',
      expired: 'secondary',
    };
    
    const labels: Record<string, string> = {
      issued: '발급됨',
      revoked: '폐기됨',
      expired: '만료됨',
    };

    return (
      <Badge variant={variants[status] || 'default'}>
        {labels[status] || status}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="admin-certificates-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">수료증 관리</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            수료증 템플릿을 관리하고 수료증을 발급하세요.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            템플릿 관리
          </TabsTrigger>
          <TabsTrigger value="certificates" className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            발급된 수료증
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">수료증 템플릿</h2>
            <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-template">
                  <Plus className="h-4 w-4 mr-2" />
                  새 템플릿
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingTemplate ? '템플릿 수정' : '새 템플릿 생성'}
                  </DialogTitle>
                </DialogHeader>
                <Form {...templateForm}>
                  <form onSubmit={templateForm.handleSubmit(handleTemplateSubmit)} className="space-y-4">
                    <FormField
                      control={templateForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>템플릿 이름</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-template-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={templateForm.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>템플릿 타입</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-template-type">
                                <SelectValue placeholder="타입을 선택하세요" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="course_completion">과정 수료</SelectItem>
                              <SelectItem value="event_attendance">행사 참석</SelectItem>
                              <SelectItem value="skill_certification">기술 인증</SelectItem>
                              <SelectItem value="achievement">성과 인정</SelectItem>
                              <SelectItem value="custom">사용자 정의</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={templateForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>설명</FormLabel>
                          <FormControl>
                            <Textarea {...field} data-testid="textarea-template-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsTemplateDialogOpen(false);
                          setEditingTemplate(null);
                          templateForm.reset();
                        }}
                        data-testid="button-cancel-template"
                      >
                        취소
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={templateMutation.isPending}
                        data-testid="button-save-template"
                      >
                        {templateMutation.isPending ? '저장 중...' : (editingTemplate ? '수정' : '생성')}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoadingTemplates ? (
            <div className="text-center py-8">템플릿을 불러오는 중...</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template: any) => (
                <Card key={template.id} data-testid={`template-card-${template.id}`}>
                  <CardHeader>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <CardDescription>
                      <Badge variant="secondary" className="mr-2">
                        {getTypeLabel(template.type)}
                      </Badge>
                      {template.isActive ? (
                        <Badge variant="default">활성</Badge>
                      ) : (
                        <Badge variant="secondary">비활성</Badge>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {template.description || '설명이 없습니다.'}
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEditTemplate(template)}
                        data-testid={`button-edit-template-${template.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleDeleteTemplate(template.id)}
                        data-testid={`button-delete-template-${template.id}`}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="certificates" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">발급된 수료증</h2>
            <Dialog open={isCertificateDialogOpen} onOpenChange={setIsCertificateDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-issue-certificate">
                  <Award className="h-4 w-4 mr-2" />
                  수료증 발급
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>수료증 발급</DialogTitle>
                </DialogHeader>
                <Form {...certificateForm}>
                  <form onSubmit={certificateForm.handleSubmit(handleCertificateSubmit)} className="space-y-4">
                    <FormField
                      control={certificateForm.control}
                      name="templateId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>템플릿</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-certificate-template">
                                <SelectValue placeholder="템플릿을 선택하세요" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {templates.map((template: any) => (
                                <SelectItem key={template.id} value={template.id}>
                                  {template.name} ({getTypeLabel(template.type)})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={certificateForm.control}
                      name="recipientId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>수령자</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-certificate-recipient">
                                <SelectValue placeholder="수령자를 선택하세요" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {users.map((user: any) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.name} ({user.email})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={certificateForm.control}
                      name="recipientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>수령자 이름 (수료증에 표시될 이름)</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-recipient-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={certificateForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>수료증 제목</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-certificate-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={certificateForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>설명</FormLabel>
                          <FormControl>
                            <Textarea {...field} data-testid="textarea-certificate-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setIsCertificateDialogOpen(false);
                          certificateForm.reset();
                        }}
                        data-testid="button-cancel-certificate"
                      >
                        취소
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={certificateMutation.isPending}
                        data-testid="button-issue-certificate-submit"
                      >
                        {certificateMutation.isPending ? '발급 중...' : '발급'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoadingCertificates ? (
            <div className="text-center py-8">수료증을 불러오는 중...</div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>수료증 번호</TableHead>
                    <TableHead>제목</TableHead>
                    <TableHead>수령자</TableHead>
                    <TableHead>타입</TableHead>
                    <TableHead>발급일</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {certificates.map((certificate: any) => (
                    <TableRow key={certificate.id} data-testid={`certificate-row-${certificate.id}`}>
                      <TableCell className="font-mono text-sm">
                        {certificate.certificateNumber}
                      </TableCell>
                      <TableCell>{certificate.title}</TableCell>
                      <TableCell>{certificate.recipientName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {getTypeLabel(certificate.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(certificate.issueDate).toLocaleDateString()}</TableCell>
                      <TableCell>{getStatusBadge(certificate.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            data-testid={`button-view-certificate-${certificate.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {certificate.status === 'issued' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleRevokeCertificate(certificate.id)}
                              data-testid={`button-revoke-certificate-${certificate.id}`}
                            >
                              <Shield className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}