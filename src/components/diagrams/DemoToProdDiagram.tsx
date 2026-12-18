import { getTranslations } from 'next-intl/server';
import DemoToProdInteractive, { type DemoToProdCopy } from '@/components/diagrams/DemoToProdInteractive';

interface DemoToProdDiagramProps {
  locale: string;
}

export default async function DemoToProdDiagram({ locale }: DemoToProdDiagramProps) {
  const t = await getTranslations({ locale, namespace: 'diagrams.demoToProd' });

  const copy: DemoToProdCopy = {
    ariaLabel: t('ariaLabel'),
    headerTag: t('headerTag'),
    headerRight: t('headerRight'),
    beforeTag: t('beforeTag'),
    beforeTitle: t('beforeTitle'),
    beforeTools: t('beforeTools'),
    beforeItems: t.raw('beforeItems') as string[],
    bridgeSteps: t.raw('bridgeSteps') as Array<{ num: string; label: string }>,
    afterTag: t('afterTag'),
    liveBadge: t('liveBadge'),
    afterTitle: t('afterTitle'),
    afterSub: t('afterSub'),
    afterItems: t.raw('afterItems') as string[],
    stageHint: t('stageHint'),
    stageDetails: t.raw('stageDetails') as {
      before: string;
      bridge: string;
      after: string;
    },
  };

  return <DemoToProdInteractive copy={copy} />;
}
