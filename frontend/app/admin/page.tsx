import AdminWorkspace from "@/components/admin-workspace";
import RoleGuard from "@/components/role-guard";

export default function AdminPage() {
    return (
        <RoleGuard role="admin">
            <AdminWorkspace />
        </RoleGuard>
    );
}
