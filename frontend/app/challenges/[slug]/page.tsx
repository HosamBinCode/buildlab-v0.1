import ChallengeDetails from "@/components/challenge-details";

type PageProps = { params: Promise<{ slug: string }> };

export default async function ChallengePage({ params }: PageProps) {
  const { slug } = await params;
  return <ChallengeDetails slug={slug} />;
}
