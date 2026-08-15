import React from 'react';
import { BrainViewer } from '../components/3d/BrainViewer';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Section } from '../components/ui/Section';
import { Info } from 'lucide-react';

export const BrainView: React.FC = () => {
  return (
    <div className="space-y-0 min-h-screen bg-[#FFFFFF]">
      {/* Page Header */}
      <PageHeader
        badge="Stage 2 — 3D Visualization"
        title="Interactive 3D Brain Explorer"
        subtitle="Explore major anatomical regions of the human brain in an interactive 3D environment. Detected tumor lesions are overlaid in real time to support diagnostic review."
      />

      {/* Main 3D Brain Viewport Canvas Container */}
      <div className="bg-[#FFFFFF] py-6 sm:py-8 border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BrainViewer heightClassName="h-[560px] sm:h-[620px]" />
        </div>
      </div>

      {/* Section: Anatomical Regions Guide */}
      <Section variant="light" className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B0B0B]">Anatomical Lobe Anatomy</h2>
            <p className="text-xs sm:text-sm text-[#555555]">
              Select any region in the 3D viewport above or click the cards below for detailed information.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-[#B43A3A]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B43A3A]" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Frontal Lobe</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Regulates decision making, reasoning, motor planning, executive function, and speech output (Broca area).
            </p>
          </Card>

          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-blue-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Parietal Lobe</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Processes tactile sensations, temperature, spatial perception, pain integration, and proprioception.
            </p>
          </Card>

          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-purple-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Temporal Lobe</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Manages auditory processing, long-term memory consolidation, and language comprehension (Wernicke area).
            </p>
          </Card>

          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-rose-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Occipital Lobe</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Primary visual processing center mapping color, motion recognition, spatial shape, and visual fields.
            </p>
          </Card>

          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-emerald-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Cerebellum</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Coordinates posture, gait balance, muscular equilibrium, fine motor control, and rapid precision movements.
            </p>
          </Card>

          <Card variant="white" className="space-y-2 border-[#E5E5E5] hover:border-amber-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
              <h3 className="font-bold text-sm sm:text-base text-[#0B0B0B]">Brainstem</h3>
            </div>
            <p className="text-xs text-[#555555] leading-relaxed">
              Controls vital involuntary autonomic functions: cardiac rhythm, arterial blood pressure, respiration, and sleep cycles.
            </p>
          </Card>
        </div>

        {/* Model Placement Instruction Notice */}
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] text-xs text-[#555555] shadow-sm">
          <Info className="w-4 h-4 text-[#B43A3A] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#0B0B0B]">Custom GLTF Model:</span> To load your custom
            3D brain mesh, place{' '}
            <code className="text-[#B43A3A] font-mono bg-[#F2F2F2] px-1.5 py-0.5 rounded border border-[#E5E5E5]">
              brain.glb
            </code>{' '}
            in{' '}
            <code className="text-[#B43A3A] font-mono bg-[#F2F2F2] px-1.5 py-0.5 rounded border border-[#E5E5E5]">
              public/models/brain.glb
            </code>
            . The system detects and loads custom GLTF binaries automatically.
          </div>
        </div>
      </Section>
    </div>
  );
};
