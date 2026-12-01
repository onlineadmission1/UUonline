import type { ModalSource } from './LeadModal';

interface ContactCtaSectionProps {
  onOpenModal: (source: ModalSource) => void;
}

export function ContactCtaSection({ onOpenModal }: ContactCtaSectionProps) {
  return (
    <section id="contactus" className="bg-primary text-white py-8 lg:py-12 text-center">
      <div className="container">
        <div className="flex flex-col items-center justify-center gap-6 lg:gap-8 xl:gap-10">
          <div className="flex flex-col gap-2">
            <h2 className="md:text-xl lg:text-2xl xl:text-3xl font-bold">
              Connect For Your Queries
            </h2>
            <p className="text-sm lg:text-base">
              We are here to help you with your queries. Please feel free to contact us.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('applyModal')}
            className="bg-white text-primary px-4 sm:px-8 py-2 rounded-md font-semibold cursor-pointer hover:bg-white/95 transition-colors"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </section>
  );
}
