# Purges every report of Dolos 2.
class PurgeDolos2Reports < ActiveRecord::Migration[8.1]
  def up
    ActiveStorage::Attachment.find_each(&:purge)
    Report.find_each { |report| report.update!(status: :purged) }
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
