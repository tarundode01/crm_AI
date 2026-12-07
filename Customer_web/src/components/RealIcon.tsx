import React from 'react';
import { 
  Home, 
  Briefcase, 
  FileText, 
  CreditCard, 
  User, 
  Calendar, 
  Download, 
  ShieldCheck, 
  Star, 
  LifeBuoy, 
  Settings, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Layers
} from 'lucide-react';

interface RealIconProps {
  name: string;
  size?: number;
  color?: string;
  focused?: boolean;
}

export const RealIcon: React.FC<RealIconProps> = ({ name, size = 20, color, focused }) => {
  const defaultColor = focused ? '#803160' : (color || '#64748B');

  switch (name) {
    case 'home':
      return <Home size={size} color={defaultColor} />;
    case 'projects':
      return <Briefcase size={size} color={focused ? '#803160' : (color || '#2563EB')} />;
    case 'billing':
      return <CreditCard size={size} color={focused ? '#803160' : (color || '#16A36A')} />;
    case 'profile':
      return <User size={size} color={focused ? '#803160' : (color || '#B58A45')} />;
    case 'services':
      return <Layers size={size} color={focused ? '#803160' : (color || '#7C3AED')} />;
    case 'quotes':
      return <FileText size={size} color={color || '#B58A45'} />;
    case 'meetings':
      return <Calendar size={size} color={color || '#2563EB'} />;
    case 'documents':
      return <FileText size={size} color={color || '#16A36A'} />;
    case 'contracts':
      return <ShieldCheck size={size} color={color || '#7C3AED'} />;
    case 'feedback':
      return <Star size={size} color={color || '#F59E0B'} />;
    case 'support':
      return <LifeBuoy size={size} color={color || '#E11D48'} />;
    case 'settings':
      return <Settings size={size} color={color || '#64748B'} />;
    case 'download':
      return <Download size={size} color={color || '#803160'} />;
    case 'security':
      return <ShieldCheck size={size} color={color || '#16A36A'} />;
    case 'check':
      return <CheckCircle2 size={size} color={color || '#16A36A'} />;
    case 'clock':
      return <Clock size={size} color={color || '#B58A45'} />;
    case 'alert':
      return <AlertCircle size={size} color={color || '#E11D48'} />;
    case 'trend':
      return <TrendingUp size={size} color={color || '#803160'} />;
    default:
      return <Layers size={size} color={defaultColor} />;
  }
};
