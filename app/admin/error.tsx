"use client";
import {
  AdminButton,
  AdminEmpty,
  AdminPageHeader,
} from "@/components/admin-ui";
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <>
      <AdminPageHeader
        title="Something went wrong"
        description="The admin view could not be loaded."
      />
      <AdminEmpty
        title="Unable to load admin data"
        description="No changes were made. You can try loading this page again."
      >
        <AdminButton onClick={reset}>Try again</AdminButton>
      </AdminEmpty>
    </>
  );
}
