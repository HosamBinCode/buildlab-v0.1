import StageWorkspace from "@/components/stage-workspace";

type StagePageProps = {
    params: Promise<{
        slug: string;
        stageSlug: string;
    }>;
};

export default async function StagePage({ params }: StagePageProps) {
    const { slug, stageSlug } = await params;

    return <StageWorkspace challengeSlug={slug} stageSlug={stageSlug} />;
}
