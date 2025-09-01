import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth.tsx';
import { apiRequest } from '@/lib/queryClient';
import { 
  MessageSquare, 
  Calendar as CalendarIcon,
  Clock,
  User,
  Bell,
  CheckCircle,
  AlertCircle,
  Video,
  Phone,
  Send,
  Plus,
  Filter,
  Search,
  BookOpen,
  Target,
  TrendingUp
} from 'lucide-react';
import { Link } from 'wouter';
import Navigation from '@/components/navigation';

interface CounselingRequest {
  id: string;
  studentId: string;
  studentName: string;
  teacherId?: string;
  teacherName?: string;
  type: 'career' | 'academic' | 'personal' | 'employment';
  subject: string;
  description: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  preferredDate: string;
  preferredTime: string;
  meetingType: 'video' | 'phone' | 'inperson';
  createdAt: string;
  updatedAt: string;
}

interface Teacher {
  id: string;
  name: string;
  department: string;
  specialization: string[];
  rating: number;
  totalSessions: number;
  profileImage?: string;
  availableHours: string[];
  bio?: string;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export default function CounselingPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<CounselingRequest[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [newMessage, setNewMessage] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [counselingType, setCounselingType] = useState('career');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchCounselingRequests();
    fetchTeachers();
    fetchMessages();
  }, []);

  const fetchCounselingRequests = async () => {
    try {
      const res = await apiRequest('GET', '/api/counseling');
      const data = await res.json();
      setRequests(data.requests || getDemoRequests());
    } catch (error) {
      console.error('Failed to fetch counseling requests:', error);
      setRequests(getDemoRequests());
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await apiRequest('GET', '/api/teachers');
      const data = await res.json();
      setTeachers(data.teachers || getDemoTeachers());
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
      setTeachers(getDemoTeachers());
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await apiRequest('GET', '/api/messages');
      const data = await res.json();
      setMessages(data.messages || getDemoMessages());
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      setMessages(getDemoMessages());
      setLoading(false);
    }
  };

  const createCounselingRequest = async () => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }
    
    if (!subject.trim() || !description.trim() || !selectedTeacher || !selectedDate) {
      return;
    }

    try {
      const res = await apiRequest('POST', '/api/counseling', {
        teacherId: selectedTeacher,
        type: counselingType,
        subject: subject.trim(),
        description: description.trim(),
        preferredDate: selectedDate.toISOString().split('T')[0],
        preferredTime: '14:00',
        meetingType: 'video'
      });

      setSubject('');
      setDescription('');
      setSelectedTeacher('');
      setSelectedDate(undefined);
      fetchCounselingRequests();
    } catch (error) {
      console.error('Failed to create counseling request:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      await apiRequest('POST', '/api/messages', {
        receiverId: 'teacher-1', // 실제로는 선택된 교사 ID
        content: newMessage.trim()
      });

      setNewMessage('');
      fetchMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getDemoRequests = (): CounselingRequest[] => {
    return [
      {
        id: '1',
        studentId: user?.id || '1',
        studentName: user?.name || '김학생',
        teacherId: 'teacher-1',
        teacherName: '이진로',
        type: 'career',
        subject: 'IT 분야 진로 상담',
        description: '컴퓨터과를 졸업하고 IT 분야로 진출하고 싶은데, 구체적으로 어떤 직무가 좋을지 상담받고 싶습니다.',
        status: 'accepted',
        preferredDate: '2024-09-20',
        preferredTime: '14:00',
        meetingType: 'video',
        createdAt: '2024-09-15',
        updatedAt: '2024-09-16'
      },
      {
        id: '2',
        studentId: user?.id || '1',
        studentName: user?.name || '김학생',
        type: 'employment',
        subject: '취업 준비 전략',
        description: '내년 졸업 예정인데, 지금부터 어떻게 취업 준비를 해야 할지 조언이 필요합니다.',
        status: 'pending',
        preferredDate: '2024-09-25',
        preferredTime: '15:00',
        meetingType: 'inperson',
        createdAt: '2024-09-14',
        updatedAt: '2024-09-14'
      }
    ];
  };

  const getDemoTeachers = (): Teacher[] => {
    return [
      {
        id: 'teacher-1',
        name: '이진로',
        department: '진로상담부',
        specialization: ['진로상담', 'IT분야', '취업지도'],
        rating: 4.8,
        totalSessions: 156,
        profileImage: '👩‍🏫',
        availableHours: ['09:00', '10:00', '14:00', '15:00', '16:00'],
        bio: '15년간 진로상담 경험을 가진 전문 상담교사입니다. 특히 IT분야 진로지도에 전문성을 가지고 있습니다.'
      },
      {
        id: 'teacher-2',
        name: '박취업',
        department: '취업지원센터',
        specialization: ['취업 상담', '면접 지도', '이력서 작성'],
        rating: 4.9,
        totalSessions: 203,
        profileImage: '👨‍🏫',
        availableHours: ['10:00', '11:00', '13:00', '14:00', '15:00'],
        bio: '기업 인사팀 출신으로 실무 경험을 바탕한 실질적인 취업 지도를 제공합니다.'
      },
      {
        id: 'teacher-3',
        name: '최학습',
        department: '학습지도부',
        specialization: ['학습상담', '진학지도', '학습전략'],
        rating: 4.7,
        totalSessions: 89,
        profileImage: '👩‍🏫',
        availableHours: ['09:00', '11:00', '13:00', '16:00'],
        bio: '학습 방법 개선과 대학 진학 지도를 전문으로 하는 상담교사입니다.'
      }
    ];
  };

  const getDemoMessages = (): Message[] => {
    return [
      {
        id: '1',
        senderId: 'teacher-1',
        senderName: '이진로',
        receiverId: user?.id || '1',
        content: '안녕하세요! 내일 상담 일정에 대해 확인차 연락드립니다. 오후 2시에 화상상담으로 진행 예정입니다.',
        timestamp: '2024-09-15T10:30:00',
        isRead: true
      },
      {
        id: '2',
        senderId: user?.id || '1',
        senderName: user?.name || '김학생',
        receiverId: 'teacher-1',
        content: '네, 확인했습니다. 감사합니다!',
        timestamp: '2024-09-15T10:32:00',
        isRead: true
      },
      {
        id: '3',
        senderId: 'teacher-2',
        senderName: '박취업',
        receiverId: user?.id || '1',
        content: '이력서 초안 검토가 완료되었습니다. 몇 가지 수정사항이 있어서 메시지를 보냅니다.',
        timestamp: '2024-09-14T16:45:00',
        isRead: false
      }
    ];
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      pending: '대기중',
      accepted: '승인됨',
      completed: '완료',
      cancelled: '취소됨'
    };

    return (
      <Badge className={styles[status as keyof typeof styles]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      career: '진로상담',
      academic: '학업 상담',
      personal: '개인 상담',
      employment: '취업 상담'
    };
    return labels[type as keyof typeof labels] || type;
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-korean">
      <Navigation />
      <div className="bg-gray-50" data-testid="counseling-page">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">진로 상담 서비스</h1>
              <p className="text-gray-600 mt-2">
                전문 상담교사와 1:1 상담을 통해 진로를 설계하세요
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">
                <MessageSquare className="w-4 h-4 mr-1" />
                {messages.filter(m => !m.isRead && m.receiverId === user?.id).length}개 신규 메시지
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="request" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="request">상담 신청</TabsTrigger>
            <TabsTrigger value="schedule">내 상담</TabsTrigger>
            <TabsTrigger value="messages">메시지</TabsTrigger>
            <TabsTrigger value="teachers">상담교사</TabsTrigger>
          </TabsList>

          {/* 상담 신청 탭 */}
          <TabsContent value="request" className="space-y-6">
            {user ? (
              <Card data-testid="create-counseling-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    새 상담 신청
                  </CardTitle>
                  <CardDescription>
                    전문 상담교사에게 1:1 상담을 신청하세요
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">상담 유형</label>
                    <Select value={counselingType} onValueChange={setCounselingType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="career">진로 상담</SelectItem>
                        <SelectItem value="employment">취업 상담</SelectItem>
                        <SelectItem value="academic">학업 상담</SelectItem>
                        <SelectItem value="personal">개인 상담</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">상담교사 선택</label>
                    <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                      <SelectTrigger>
                        <SelectValue placeholder="상담교사를 선택하세요" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map(teacher => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.name} - {teacher.department}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">상담 제목</label>
                  <Input
                    placeholder="상담 제목을 입력하세요"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    data-testid="input-counseling-subject"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">상담 내용</label>
                  <Textarea
                    placeholder="상담받고 싶은 내용을 자세히 작성해주세요"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    data-testid="textarea-counseling-description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">희망 날짜</label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      className="rounded-md border"
                      data-testid="calendar-preferred-date"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">희망 시간</label>
                      <Select defaultValue="14:00">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="09:00">09:00</SelectItem>
                          <SelectItem value="10:00">10:00</SelectItem>
                          <SelectItem value="11:00">11:00</SelectItem>
                          <SelectItem value="13:00">13:00</SelectItem>
                          <SelectItem value="14:00">14:00</SelectItem>
                          <SelectItem value="15:00">15:00</SelectItem>
                          <SelectItem value="16:00">16:00</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">상담 방식</label>
                      <Select defaultValue="video">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="video">화상상담</SelectItem>
                          <SelectItem value="phone">전화상담</SelectItem>
                          <SelectItem value="inperson">대면상담</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={createCounselingRequest} 
                  className="w-full"
                  data-testid="button-submit-counseling"
                >
                  상담 신청하기
                </Button>
              </CardContent>
            </Card>
            ) : (
              <Card data-testid="login-required-counseling-card">
                <CardContent className="text-center py-8">
                  <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">상담 신청하기</h3>
                  <p className="text-gray-600 mb-4">
                    전문 상담교사와 1:1 상담을 받으려면 로그인이 필요합니다.
                  </p>
                  <Button asChild>
                    <Link href="/login">로그인하기</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* 내 상담 탭 */}
          <TabsContent value="schedule" className="space-y-6">
            <div className="space-y-4">
              {requests.map((request) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow" data-testid={`request-${request.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold">{request.subject}</h3>
                          {getStatusBadge(request.status)}
                          <Badge variant="outline">{getTypeLabel(request.type)}</Badge>
                        </div>
                        
                        {request.teacherName && (
                          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                            <User className="w-4 h-4" />
                            <span>담당교사: {request.teacherName}</span>
                          </div>
                        )}

                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center space-x-1">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{request.preferredDate}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{request.preferredTime}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {request.meetingType === 'video' && <Video className="w-4 h-4" />}
                            {request.meetingType === 'phone' && <Phone className="w-4 h-4" />}
                            {request.meetingType === 'inperson' && <User className="w-4 h-4" />}
                            <span>
                              {request.meetingType === 'video' && '화상상담'}
                              {request.meetingType === 'phone' && '전화상담'}
                              {request.meetingType === 'inperson' && '대면상담'}
                            </span>
                          </div>
                        </div>

                        <p className="text-gray-600 text-sm">{request.description}</p>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        {request.status === 'accepted' && (
                          <Button size="sm" data-testid={`button-join-${request.id}`}>
                            <Video className="w-4 h-4 mr-1" />
                            상담 참가
                          </Button>
                        )}
                        {request.status === 'pending' && (
                          <Button size="sm" variant="outline">
                            <AlertCircle className="w-4 h-4 mr-1" />
                            대기중
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* 메시지 탭 */}
          <TabsContent value="messages" className="space-y-6">
            <Card data-testid="messages-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  메시지
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg ${
                        message.senderId === user?.id
                          ? 'bg-blue-100 ml-12'
                          : 'bg-gray-100 mr-12'
                      }`}
                      data-testid={`message-${message.id}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm">{message.senderName}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm">{message.content}</p>
                      {!message.isRead && message.receiverId === user?.id && (
                        <Badge variant="destructive" className="text-xs mt-1">
                          새 메시지
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Input
                    placeholder="메시지를 입력하세요..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    data-testid="input-new-message"
                  />
                  <Button onClick={sendMessage} data-testid="button-send-message">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 상담교사 탭 */}
          <TabsContent value="teachers" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teachers.map((teacher) => (
                <Card key={teacher.id} className="hover:shadow-lg transition-shadow" data-testid={`teacher-${teacher.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl">
                        {teacher.profileImage || '👨‍🏫'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{teacher.name}</h3>
                        <p className="text-sm text-gray-600">{teacher.department}</p>
                        <div className="flex items-center space-x-1 mt-1">
                          <div className="flex text-yellow-400">
                            {'★'.repeat(Math.floor(teacher.rating))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {teacher.rating} ({teacher.totalSessions}회)
                          </span>
                        </div>
                      </div>
                    </div>

                    {teacher.bio && (
                      <p className="text-sm text-gray-600 mb-4">{teacher.bio}</p>
                    )}

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium mb-2">전문 분야</p>
                        <div className="flex flex-wrap gap-1">
                          {teacher.specialization.map((spec, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">상담 가능 시간</p>
                        <div className="flex flex-wrap gap-1">
                          {teacher.availableHours.slice(0, 3).map((hour, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {hour}
                            </Badge>
                          ))}
                          {teacher.availableHours.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{teacher.availableHours.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button 
                      className="w-full mt-4"
                      onClick={() => setSelectedTeacher(teacher.id)}
                      data-testid={`button-select-teacher-${teacher.id}`}
                    >
                      이 교사에게 상담 신청
                    </Button>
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