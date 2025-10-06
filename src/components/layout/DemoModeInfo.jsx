import React from 'react';
import { Info, Users, Shield, User } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DemoModeInfo = () => {
  return (
    <Card className=" mb-6\>
 <CardHeader>
 <CardTitle className=\flex items-center gap-2\>
 <Info className=\h-5 w-5\ />
 Demo Mode - Independent Weekly Pulse System
 </CardTitle>
 <CardDescription>
 This application now runs completely independently without any external dependencies.
 </CardDescription>
 </CardHeader>
 <CardContent className=\space-y-4\>
 <Alert>
 <Users className=\h-4 w-4\ />
 <AlertDescription>
 <strong>Available Demo Users:</strong> You can switch between different user roles using the user switcher in the sidebar.
 </AlertDescription>
 </Alert>
 
 <div className=\grid gap-3\>
 <div className=\flex items-center justify-between p-2 bg-red-50 rounded-lg\>
 <div className=\flex items-center gap-2\>
 <Shield className=\h-4 w-4 text-red-600\ />
 <span className=\font-medium\>Admin User</span>
 <span className=\text-sm text-gray-600\>(admin@company.com)</span>
 </div>
 <Badge className=\bg-red-100 text-red-800\>Admin</Badge>
 </div>
 
 <div className=\flex items-center justify-between p-2 bg-blue-50 rounded-lg\>
 <div className=\flex items-center gap-2\>
 <Users className=\h-4 w-4 text-blue-600\ />
 <span className=\font-medium\>Team Leader</span>
 <span className=\text-sm text-gray-600\>(leader@company.com)</span>
 </div>
 <Badge className=\bg-blue-100 text-blue-800\>Team Leader</Badge>
 </div>
 
 <div className=\flex items-center justify-between p-2 bg-green-50 rounded-lg\>
 <div className=\flex items-center gap-2\>
 <User className=\h-4 w-4 text-green-600\ />
 <span className=\font-medium\>Team Member 1</span>
 <span className=\text-sm text-gray-600\>(member1@company.com)</span>
 </div>
 <Badge className=\bg-green-100 text-green-800\>Member</Badge>
 </div>
 
 <div className=\flex items-center justify-between p-2 bg-green-50 rounded-lg\>
 <div className=\flex items-center gap-2\>
 <User className=\h-4 w-4 text-green-600\ />
 <span className=\font-medium\>Team Member 2</span>
 <span className=\text-sm text-gray-600\>(member2@company.com)</span>
 </div>
 <Badge className=\bg-green-100 text-green-800\>Member</Badge>
 </div>
 </div>

 <Alert>
 <Info className=\h-4 w-4\ />
 <AlertDescription>
 <strong>Key Features:</strong>
 <ul className=\mt-1 text-sm list-disc list-inside space-y-1\>
 <li><strong>Admin Dashboard:</strong> Complete system overview, user management, organization settings</li>
 <li><strong>Team Management:</strong> Create/manage teams, assign roles, team performance analytics</li>
 <li><strong>Report Management:</strong> Create, edit, submit weekly reports with custom templates</li>
 <li><strong>AI Assistant:</strong> Intelligent report analysis and suggestions (mock responses)</li>
 <li><strong>Template Management:</strong> Custom report templates for different teams</li>
 <li><strong>Organization Management:</strong> Multi-organization support with role-based access</li>
 </ul>
 </AlertDescription>
 </Alert>
 </CardContent>
 </Card>
 );
};

export default DemoModeInfo;
