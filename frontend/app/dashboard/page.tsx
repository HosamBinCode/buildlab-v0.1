import StudentDashboard from "@/components/student-dashboard";
import RoleGuard from "@/components/role-guard";

export default function DashboardPage() {
    return (
        <RoleGuard role="student">
            <StudentDashboard />
        </RoleGuard>
    );
}
