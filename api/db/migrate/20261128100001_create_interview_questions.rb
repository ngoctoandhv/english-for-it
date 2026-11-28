class CreateInterviewQuestions < ActiveRecord::Migration[8.1]
  def change
    create_table :interview_questions do |t|
      t.string :track, null: false
      t.string :seniorities, array: true, null: false, default: []
      t.text :question_en, null: false
      t.text :question_vi, null: false
      t.text :tips_vi, null: false
      t.text :answer_en, null: false
      t.text :answer_vi, null: false
      t.string :key_phrases, array: true, null: false, default: []
      t.string :slug, null: false
      t.integer :position, null: false, default: 0
      t.string :status, null: false, default: "draft"
      t.timestamps
    end
    add_index :interview_questions, :slug, unique: true
    add_index :interview_questions, %i[track position]
    add_index :interview_questions, :seniorities, using: :gin
    add_check_constraint :interview_questions, "status IN ('draft','reviewed','published')", name: "interview_questions_status_check"
    add_check_constraint :interview_questions,
                         "track IN ('general','javascript','react','vue','web','database','ruby','api','oop','system_design')",
                         name: "interview_questions_track_check"
  end
end
