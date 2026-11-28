class AllUnitsOpen < ActiveRecord::Migration[8.1]
  def change
    # Learner choice: open every path unit at once instead of unlocking them in order.
    add_column :users, :all_units_open, :boolean, null: false, default: false
  end
end
