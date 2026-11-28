module Api
  module V1
    module Admin
      class InterviewQuestionsController < ResourcesController
        private

        def model = InterviewQuestion
        def index_scope = InterviewQuestion.ordered.includes(audio_attachment: :blob)

        def permitted
          params.require(:question).permit(:track, :question_en, :question_vi, :tips_vi, :answer_en, :answer_vi, :slug, :position, :status,
                                           seniorities: [], key_phrases: [])
        end

        def serialize(q)
          q.attributes.slice(*%w[id track seniorities question_en question_vi tips_vi answer_en answer_vi key_phrases slug position status])
           .merge(audio_url: AudioUrl.call(q.audio))
        end
      end
    end
  end
end
