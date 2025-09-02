import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { apiRequest } from '@/lib/queryClient';

interface User {
  id: string;
  name: string;
  email?: string;
  profileImage?: string;
  userType: 'student' | 'graduate' | 'teacher' | 'company' | 'admin';
  isDetailProfileCompleted: boolean;
  createdAt: Date;
}

interface UserProfile {
  id: string;
  userId: string;
  studentId?: string;
  graduationYear?: number;
  major?: string;
  currentStatus?: string;
  address?: string;
  currentCompany?: string;
  currentPosition?: string;
  skills?: any;
  certifications?: any;
  bio?: string;
  interests?: any;
  goals?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (kakaoUserInfo: any, userType?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (profileData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      setIsLoading(true);
      const res = await apiRequest('/api/users/me');
      
      const data = res;
      setUser(data?.user || null);
      setProfile(data?.profile || null);
    } catch (error) {
      // 네트워크 에러나 예상치 못한 에러만 로그 출력
      console.error('Network error while refreshing user:', error);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (kakaoUserInfo: any, userType?: string) => {
    try {
      setIsLoading(true);
      
      // 2단계 로그인인 경우 (카카오 + 사용자 타입)
      if (userType) {
        const res = await apiRequest('/api/auth/kakao-complete', {
          method: 'POST',
          body: JSON.stringify({ kakaoUserInfo, userType })
        });
        const data = res;
        setUser(data?.user || null);
        await refreshUser(); // 프로필 정보도 가져오기
      } else {
        // 기존 dev-login 호환성 유지
        const res = await apiRequest('/api/auth/dev-login', {
          method: 'POST',
          body: JSON.stringify({ userType: kakaoUserInfo.userType || 'student' })
        });
        const data = res;
        setUser(data?.user || null);
        await refreshUser(); // 프로필 정보도 가져오기
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // 서버에서 세션 완전 삭제
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // 클라이언트 상태 완전 정리
      setUser(null);
      setProfile(null);
      
      // 로컬 스토리지 정리
      localStorage.clear();
      sessionStorage.clear();
      
      // 현재 페이지가 로그인이 필요한 페이지라면 홈으로 리다이렉트
      const currentPath = window.location.pathname;
      const protectedPaths = [
        '/dashboard', '/profile', '/resume-management', 
        '/teacher-resume-review', '/ai-resume-review', '/jobs/create',
        '/company', '/admin', '/students', '/reports', '/stats'
      ];
      
      if (protectedPaths.some(path => currentPath.startsWith(path))) {
        window.location.href = '/';
      }
    }
  };

  const updateProfile = async (profileData: any) => {
    try {
      const res = await apiRequest('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      const data = res;
      setProfile(data?.profile || null);
      
      // 프로필 완료 상태 업데이트
      if (!user?.isDetailProfileCompleted) {
        await refreshUser();
      }
    } catch (error) {
      console.error('Profile update failed:', error);
      throw error;
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const value: AuthContextType = {
    user,
    profile,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}