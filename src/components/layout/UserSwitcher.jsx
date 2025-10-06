import React, { useState, useEffect } from 'react';
import { User, ChevronDown, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const UserSwitcher = () => {
  const { user, users, switchUser, logout } = useAuth();

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      case 'team_leader':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'member':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'team_leader':
        return 'Team Leader';
      case 'member':
        return 'Member';
      default:
        return 'User';
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!user) {
    return (
      <div className=" flex items-center space-x-2 p-2\>
 <div className=\h-8 w-8 bg-gray-200 rounded-full animate-pulse\ />
 <div className=\space-y-1\>
 <div className=\h-3 w-20 bg-gray-200 rounded animate-pulse\ />
 <div className=\h-2 w-16 bg-gray-200 rounded animate-pulse\ />
 </div>
 </div>
 );
 }

 return (
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button 
 variant=\ghost\ 
 className=\w-full justify-start space-x-2 h-auto p-2\
 >
 <Avatar className=\h-8 w-8\>
 <AvatarImage src={user.avatar} alt={user.name} />
 <AvatarFallback className=\text-xs font-medium\>
 {getInitials(user.name)}
 </AvatarFallback>
 </Avatar>
 <div className=\flex-1 text-left\>
 <p className=\text-sm font-medium leading-none\>{user.name}</p>
 <p className=\text-xs text-muted-foreground\>{user.email}</p>
 </div>
 <ChevronDown className=\h-4 w-4 opacity-50\ />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent className=\w-64\ align=\start\>
 <DropdownMenuLabel className=\pb-2\>
 <div className=\flex items-center justify-between\>
 <span>Switch User</span>
 <Badge className={getRoleColor(user.role)}>
 {getRoleLabel(user.role)}
 </Badge>
 </div>
 </DropdownMenuLabel>
 <DropdownMenuSeparator />
 
 {users.map((availableUser) => (
 <DropdownMenuItem
 key={availableUser.id}
 onClick={() => switchUser(availableUser.id)}
 className={space-x-2 }
 >
 <Avatar className=\h-6 w-6\>
 <AvatarImage src={availableUser.avatar} alt={availableUser.name} />
 <AvatarFallback className=\text-xs\>
 {getInitials(availableUser.name)}
 </AvatarFallback>
 </Avatar>
 <div className=\flex-1\>
 <p className=\text-sm font-medium\>{availableUser.name}</p>
 <p className=\text-xs text-muted-foreground\>{availableUser.email}</p>
 </div>
 <Badge 
 variant=\outline\ 
 className={getRoleColor(availableUser.role) + ' text-xs'}
 >
 {getRoleLabel(availableUser.role)}
 </Badge>
 </DropdownMenuItem>
 ))}
 
 <DropdownMenuSeparator />
 <DropdownMenuItem onClick={logout} className=\text-red-600 focus:text-red-600\>
 <LogOut className=\mr-2 h-4 w-4\ />
 <span>Log out</span>
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 );
};

export default UserSwitcher;
