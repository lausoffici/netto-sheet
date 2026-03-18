import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

const allowedEmails = process.env.ALLOWED_EMAILS
  ? process.env.ALLOWED_EMAILS.split(',').map(e => e.trim()).filter(Boolean)
  : [];

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [Google],
  callbacks: {
    signIn({ user }) {
      if (allowedEmails.length === 0) return false;
      return allowedEmails.includes(user.email ?? '');
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
});
