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
  login: (kakaoUserInfo: any) => Promise<void>;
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
      const res = await apiRequest('GET', '/api/auth/me');
      
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setProfile(data.profile || null);
      } else {
        // 서버 에러인 경우만 로그 출력
        if (res.status >= 500) {
          console.error('Server error while refreshing user:', res.status);
        }
        setUser(null);
        setProfile(null);
      }
    } catch (error) {
      // 네트워크 에러나 예상치 못한 에러만 로그 출력
      console.error('Network error while refreshing user:', error);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (kakaoUserInfo: any) => {
    try {
      setIsLoading(true);
      const res = await apiRequest('POST', '/api/auth/kakao-login', {
        accessToken: 'simulated-token', // 실제 구현 시 실제 토큰 사용
        userInfo: kakaoUserInfo,
      });
      const data = await res.json();
      setUser(data.user);
      await refreshUser(); // 프로필 정보도 가져오기
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setProfile(null);
    }
  };

  const updateProfile = async (profileData: any) => {
    try {
      const res = await apiRequest('PUT', '/api/profile', profileData);
      const data = await res.json();
      setProfile(data.profile);
      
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