# A common interview question with a model answer, answering tips in Vietnamese and the key phrases a good answer uses.
# Tagged by track (general, frontend, backend, OOP, system design) and by the seniority levels it is asked at.
class InterviewQuestion < ApplicationRecord
  include Publishable
  include AudioAttachable # the model answer, read aloud

  TRACKS = %w[general javascript react vue web database ruby api oop system_design].freeze
  GROUPS = { "general" => %w[general], "frontend" => %w[javascript react vue web], "backend" => %w[database ruby api],
             "oop" => %w[oop], "system_design" => %w[system_design] }.freeze
  SENIORITIES = %w[intern fresher junior senior].freeze

  validates :question_en, :question_vi, :tips_vi, :answer_en, :answer_vi, presence: true
  validates :track, inclusion: { in: TRACKS }
  validates :slug, presence: true, uniqueness: true, format: { with: /\A[a-z0-9-]+\z/ }
  validate :seniorities_are_known

  before_validation { self.slug = question_en.to_s.parameterize.first(80).delete_suffix("-") if slug.blank? }

  scope :ordered, -> { order(:track, :position, :id) }
  scope :for_seniority, ->(level) { where("? = ANY (seniorities)", level) }

  private

  def seniorities_are_known
    errors.add(:seniorities, "must list at least one of #{SENIORITIES.join(', ')}") if seniorities.blank? || (seniorities - SENIORITIES).any?
  end
end
