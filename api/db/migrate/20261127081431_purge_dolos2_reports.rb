# Purges the reports of Dolos 2 that are not queued or running, and all kgrams.csv files.
class PurgeDolos2Reports < ActiveRecord::Migration[8.1]
  def up
    Report.where.not(status: %i[queued running]).find_each(&:purge_files!)
    ActiveStorage::Attachment.where(record_type: 'Report', name: 'kgrams').find_each(&:purge)
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
