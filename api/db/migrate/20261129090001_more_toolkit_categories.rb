class MoreToolkitCategories < ActiveRecord::Migration[8.1]
  OLD = %w[pr_feedback standup meeting incident email].freeze
  NEW = %w[ask_help discuss_code tech_choice experience].freeze

  def up = replace(OLD + NEW)

  def down
    execute "DELETE FROM toolkit_phrases WHERE category IN (#{NEW.map { |c| "'#{c}'" }.join(',')})"
    replace(OLD)
  end

  private

  def replace(list)
    name = connection.check_constraints(:toolkit_phrases).find { |c| c.expression.include?("category") }.name
    remove_check_constraint :toolkit_phrases, name: name
    add_check_constraint :toolkit_phrases, "category IN (#{list.map { |c| "'#{c}'" }.join(',')})", name: name
  end
end
