import { redirect } from 'next/navigation';

/** Web sign-in is disabled; account access lives exclusively in the RantWala mobile app. */
export default function LoginRedirect() {
  redirect('/download');
}
