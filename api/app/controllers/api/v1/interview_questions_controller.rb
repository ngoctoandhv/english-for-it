module Api
  module V1
    class InterviewQuestionsController < BaseController
      include Authenticatable

      # GET /interview/questions?track=react|frontend&seniority=junior
      def index
        scope = InterviewQuestion.published.ordered.includes(audio_attachment: :blob)
        track = params[:track].to_s
        if InterviewQuestion::GROUPS.key?(track) then scope = scope.where(track: InterviewQuestion::GROUPS[track])
        elsif InterviewQuestion::TRACKS.include?(track) then scope = scope.where(track: track)
        end
        scope = scope.for_seniority(params[:seniority]) if InterviewQuestion::SENIORITIES.include?(params[:seniority])
        render json: { data: scope.map { |q| serialize(q) } }
      end

      # GET /interview/summary: how many published questions each track has, per seniority.
      def summary
        rows = InterviewQuestion.published.pluck(:track, :seniorities)
        counts = InterviewQuestion::TRACKS.to_h do |t|
          [ t, InterviewQuestion::SENIORITIES.to_h { |s| [ s, rows.count { |tr, ss| tr == t && ss.include?(s) } ] } ]
        end
        render json: { data: { tracks: counts, groups: InterviewQuestion::GROUPS } }
      end

      private

      def serialize(q)
        { id: q.id, slug: q.slug, track: q.track, seniorities: q.seniorities, question_en: q.question_en, question_vi: q.question_vi,
          tips_vi: q.tips_vi, answer_en: q.answer_en, answer_vi: q.answer_vi, key_phrases: q.key_phrases, audio_url: AudioUrl.call(q.audio) }
      end
    end
  end
end
